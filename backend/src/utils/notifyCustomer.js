const NotificationTemplate = require("../models/NotificationTemplate");
const Employee = require("../models/Employee");
const { getTransport } = require("./mailer");
const { buildBookingEmailHtml, buildInternalNotificationEmailHtml } = require("./emailTemplate");

const COMPANY_NAME = process.env.SMTP_FROM_NAME || "ENE Electrical";

const STATUS_HEADING = {
  new: { heading: "New Appointment Scheduled", subtitle: "appointment has been added to your schedule." },
  approved: { heading: "Appointment Approved", subtitle: "appointment has been approved and confirmed." },
  pending: { heading: "Appointment Pending", subtitle: "appointment is awaiting confirmation." },
  cancelled: { heading: "Appointment Cancelled", subtitle: "appointment has been cancelled." },
};

// Booking dates are stored as UTC-midnight date-only values (see backend
// routes/bookings.js stats comment) -- format via UTC getters so the email
// shows the same calendar day the customer picked, regardless of the
// server's local timezone.
function formatBookingDate(date) {
  const d = new Date(date);
  const utcDate = new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return utcDate.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function substitute(text, values) {
  return Object.entries(values).reduce((acc, [token, value]) => acc.split(token).join(value), text);
}

function applyPlaceholders(template, booking) {
  const values = {
    "%customer_name%": booking.customerName,
    "%service_name%": booking.serviceType,
    "%appointment_date%": formatBookingDate(booking.date),
    "%appointment_time%": booking.timeSlot,
    "%company_name%": COMPANY_NAME,
  };

  return {
    subject: substitute(template.subject, values),
    body: substitute(template.body, values),
  };
}

async function sendBookingStatusEmail(booking) {
  try {
    const template = await NotificationTemplate.findOne({ status: booking.status, recipient: "customer" });
    if (!template || !template.enabled) return;

    const transport = getTransport();
    if (!transport) return;

    const { subject, body } = applyPlaceholders(template, booking);
    const html = buildBookingEmailHtml({
      booking,
      subject,
      body,
      dateText: formatBookingDate(booking.date),
    });

    await transport.sendMail({
      from: `"${COMPANY_NAME}" <${process.env.SMTP_USER}>`,
      to: booking.email,
      subject,
      text: body,
      html,
    });
  } catch (err) {
    console.error("Failed to send booking status email:", err.code || err.message, err.command || "");
  }
}

// Notifies every visible, available employee assigned to the booked service
// (there's no per-booking employee assignment yet, so this matches on the
// employee's `services` list rather than a single specific person) using the
// admin-editable employee template for the booking's current status.
async function notifyEmployeesOfBookingStatus(booking) {
  try {
    const template = await NotificationTemplate.findOne({ status: booking.status, recipient: "employee" });
    if (!template || !template.enabled) return;

    const transport = getTransport();
    if (!transport) return;

    const employees = await Employee.find({
      services: booking.serviceType,
      visibility: "visible",
      availability: "available",
    });
    if (employees.length === 0) return;

    const startTime = String(booking.timeSlot).split(" - ")[0].trim();
    const values = {
      "%service_name%": booking.serviceType,
      "%appointment_date%": formatBookingDate(booking.date),
      "%appointment_time%": booking.timeSlot,
      "%appointment_start_time%": startTime,
      "%company_name%": COMPANY_NAME,
    };

    const status = STATUS_HEADING[booking.status] || STATUS_HEADING.new;

    await Promise.all(
      employees.map((employee) => {
        const employeeValues = { ...values, "%employee_full_name%": employee.name };
        const subject = substitute(template.subject, employeeValues);
        const body = substitute(template.body, employeeValues);

        const html = buildInternalNotificationEmailHtml({
          heading: status.heading,
          subtitle: `A ${booking.serviceType} ${status.subtitle}`,
          body,
          details: [
            { label: "Service", value: booking.serviceType },
            { label: "Date", value: values["%appointment_date%"] },
            { label: "Start Time", value: startTime },
          ],
        });

        return transport
          .sendMail({
            from: `"${COMPANY_NAME}" <${process.env.SMTP_USER}>`,
            to: employee.email,
            subject,
            text: body,
            html,
          })
          .catch((err) =>
            console.error(`Failed to send employee notification to ${employee.email}:`, err.code || err.message)
          );
      })
    );
  } catch (err) {
    console.error("Failed to notify employees of booking status:", err.code || err.message, err.command || "");
  }
}

module.exports = { sendBookingStatusEmail, notifyEmployeesOfBookingStatus };

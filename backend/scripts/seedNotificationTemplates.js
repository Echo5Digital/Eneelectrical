require("dotenv").config();
const mongoose = require("mongoose");
const NotificationTemplate = require("../src/models/NotificationTemplate");

const DEFAULT_TEMPLATES = [
  {
    recipient: "customer",
    status: "new",
    subject: "%service_name% Appointment Received",
    body: [
      "Dear %customer_name%,",
      "",
      "You have successfully scheduled a %service_name% appointment on %appointment_date% at %appointment_time%.",
      "",
      "Thank you for choosing our company,",
      "%company_name%",
    ].join("\n"),
  },
  {
    recipient: "customer",
    status: "approved",
    subject: "%service_name% Appointment Approved",
    body: [
      "Dear %customer_name%,",
      "",
      "You have successfully scheduled a %service_name% appointment on %appointment_date% at %appointment_time%.",
      "",
      "Thank you for choosing our company,",
      "%company_name%",
    ].join("\n"),
  },
  {
    recipient: "customer",
    status: "pending",
    subject: "%service_name% Appointment Pending",
    body: [
      "Dear %customer_name%,",
      "",
      "Your %service_name% appointment, scheduled for %appointment_date% at %appointment_time%, is waiting for confirmation.",
      "",
      "Thank you for choosing our company,",
      "%company_name%",
    ].join("\n"),
  },
  {
    recipient: "customer",
    status: "cancelled",
    subject: "%service_name% Appointment Cancelled",
    body: [
      "Dear %customer_name%,",
      "",
      "Your %service_name% appointment, scheduled on %appointment_date% at %appointment_time%, has been cancelled.",
      "",
      "Thank you for choosing our company,",
      "%company_name%",
    ].join("\n"),
  },
  {
    recipient: "employee",
    status: "new",
    subject: "New %service_name% Appointment Scheduled",
    body: [
      "Hi %employee_full_name%,",
      "",
      "You have one confirmed %service_name% appointment on %appointment_date% at %appointment_time%. The appointment is added to your schedule.",
      "",
      "Thank you,",
      "%company_name%",
    ].join("\n"),
  },
  {
    recipient: "employee",
    status: "approved",
    subject: "%service_name% Appointment Approved",
    body: [
      "Hi %employee_full_name%,",
      "",
      "The %service_name% appointment on %appointment_date% at %appointment_time% has been approved and is confirmed on your schedule.",
      "",
      "Thank you,",
      "%company_name%",
    ].join("\n"),
  },
  {
    recipient: "employee",
    status: "pending",
    subject: "%service_name% Appointment Pending",
    body: [
      "Hi %employee_full_name%,",
      "",
      "The %service_name% appointment on %appointment_date% at %appointment_time% is awaiting confirmation.",
      "",
      "Thank you,",
      "%company_name%",
    ].join("\n"),
  },
  {
    recipient: "employee",
    status: "cancelled",
    subject: "%service_name% Appointment Cancelled",
    body: [
      "Hi %employee_full_name%,",
      "",
      "The %service_name% appointment on %appointment_date% at %appointment_time% has been cancelled and removed from your schedule.",
      "",
      "Thank you,",
      "%company_name%",
    ].join("\n"),
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB");

  for (const template of DEFAULT_TEMPLATES) {
    const existing = await NotificationTemplate.findOne({
      recipient: template.recipient,
      status: template.status,
    });
    if (existing) {
      console.log(`Skipping existing: ${template.recipient}/${template.status}`);
      continue;
    }
    await NotificationTemplate.create(template);
    console.log(`Created: ${template.recipient}/${template.status}`);
  }

  await mongoose.disconnect();
  console.log("Done.");
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

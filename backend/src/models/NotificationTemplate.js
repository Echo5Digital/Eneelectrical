const mongoose = require("mongoose");

const notificationTemplateSchema = new mongoose.Schema(
  {
    recipient: {
      type: String,
      enum: ["customer", "employee"],
      required: true,
      default: "customer",
    },
    status: {
      type: String,
      enum: ["new", "approved", "pending", "cancelled"],
      required: true,
    },
    subject: { type: String, required: true, trim: true },
    body: { type: String, required: true },
    enabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

notificationTemplateSchema.index({ recipient: 1, status: 1 }, { unique: true });

module.exports = mongoose.model("NotificationTemplate", notificationTemplateSchema);

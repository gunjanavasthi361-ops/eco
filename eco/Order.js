import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [
      {
        name: String,
        price: Number,
        image: String,
        productId: String,
        quantity: { type: Number, default: 1 },
      },
    ],
    delivery: {
      addressLine1: String,
      addressLine2: String,
      city: String,
      state: String,
      postalCode: String,
      country: String,
      phone: String,
      alternatePhone: String,
      email: String,
    },
    paymentMethod: { type: String, enum: ["upi", "card", "cod"], required: true },
    status: { type: String, enum: ["created", "paid", "shipped", "delivered"], default: "created" },
    totalAmount: { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);









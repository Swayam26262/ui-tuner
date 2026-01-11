import mongoose, { Schema, type InferSchemaType } from "mongoose";

const AuditSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    imageUrl: { type: String, required: true },
    imageMimeType: { type: String },
    imageDataBase64: { type: String },
    url: { type: String },
    styleChoice: { type: String, default: "default" },
    status: {
      type: String,
      enum: ["processing", "done", "failed"],
      default: "processing",
      index: true,
    },
    rawAnalysis: { type: Schema.Types.Mixed },
    resultJson: { type: Schema.Types.Mixed },
    errorMessage: { type: String },
  },
  { timestamps: true }
);

export type AuditDocument = InferSchemaType<typeof AuditSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Audit =
  (mongoose.models.Audit as mongoose.Model<AuditDocument>) ||
  mongoose.model<AuditDocument>("Audit", AuditSchema);

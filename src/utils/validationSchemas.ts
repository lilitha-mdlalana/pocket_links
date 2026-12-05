import * as Yup from "yup";
import { normalizeUrl } from "@/utils/linkHelpers";

export const linkValidationSchema = Yup.object().shape({
  url: Yup.string()
    .transform((v) => (typeof v === "string" ? normalizeUrl(v) : v))
    .url("That doesn't look like a web address")
    .matches(/^https?:\/\//i, "Use a web address that starts with http:// or https://")
    .required("Paste the link you want to save"),
  title: Yup.string().trim().max(120, "Keep the title under 120 characters"),
  description: Yup.string().trim().max(200, "Keep the description under 200 characters"),
});

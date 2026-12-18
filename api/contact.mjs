/**
 * Vercel Function for POST /api/contact. Runs the same handler as the Docker
 * API server (server/contact.mjs). Configure it in the Vercel project's
 * Environment Variables (see .env.example).
 *
 * On Vercel the file system is read-only, so the local enquiry store (and the
 * /admin inbox) is not used: enquiries go to Brevo and the Google Sheet.
 */
import { handleContact } from "../server/contact.mjs";

export default function handler(req, res) {
  return handleContact(req, res);
}

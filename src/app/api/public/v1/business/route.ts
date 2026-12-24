import { publicDocument } from "@/lib/api/public-v1";
import { publicBusiness } from "@/lib/api/public-v1-content";

export function GET() {
  return publicDocument(publicBusiness);
}

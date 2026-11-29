import { mailLink, whatsappLink, type Category } from "@/lib/data";
import { Mail, MessageCircle } from "./icons";

/** WhatsApp and email buttons with the section already named in the message. */
export function EnquiryButtons({ category, compact = false }: { category: Category; compact?: boolean }) {
  const message = `Hello, I have an enquiry about ${category.name}.`;
  const size = compact ? "px-4 py-2.5 text-xs" : "px-6 py-3.5 text-sm";
  return (
    <div className="flex flex-wrap gap-3">
      <a
        href={whatsappLink(message)}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-2 rounded-full bg-accent font-medium text-white transition-colors hover:bg-accent-hover ${size}`}
      >
        <MessageCircle className="h-4 w-4" /> {category.enquiry?.button ?? "Enquire"}
      </a>
      <a
        href={mailLink(`Enquiry: ${category.name}`, message)}
        className={`inline-flex items-center gap-2 rounded-full border border-current font-medium opacity-80 transition-opacity hover:opacity-100 ${size}`}
      >
        <Mail className="h-4 w-4" /> Email us
      </a>
    </div>
  );
}

import type { SVGProps } from "react";

const Stroke = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props} />
);

export const CheckIcon = (props: SVGProps<SVGSVGElement>) => <Stroke {...props}><path d="m5 12.5 4.5 4.5L19 7.5" /></Stroke>;
export const CloseIcon = (props: SVGProps<SVGSVGElement>) => <Stroke {...props}><path d="M6 6l12 12M18 6 6 18" /></Stroke>;
export const ChevronIcon = (props: SVGProps<SVGSVGElement>) => <Stroke {...props}><path d="m6 9 6 6 6-6" /></Stroke>;
export const PlayIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true" focusable="false" {...props}><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8a.8.8 0 0 0-1.2.7Z" /></svg>
);
export const WhatsAppIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true" focusable="false" {...props}><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" /></svg>
);

export const StarIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true" focusable="false" {...props}><path d="m12 2.2 3 6.2 6.8.9-5 4.7 1.3 6.8L12 17.5l-6.1 3.3 1.3-6.8-5-4.7 6.8-.9Z" /></svg>
);

/* Dashboard. */
export const PhoneIcon = (props: SVGProps<SVGSVGElement>) => <Stroke {...props}><path d="M21 16.5v2.8a1.9 1.9 0 0 1-2.1 1.9A18.6 18.6 0 0 1 2.8 5.1 1.9 1.9 0 0 1 4.7 3h2.8a1.9 1.9 0 0 1 1.9 1.6c.1.9.3 1.8.6 2.6a1.9 1.9 0 0 1-.4 2l-1.2 1.2a15 15 0 0 0 5.6 5.6l1.2-1.2a1.9 1.9 0 0 1 2-.4c.8.3 1.7.5 2.6.6a1.9 1.9 0 0 1 1.2 1.5Z" /></Stroke>;
export const RefreshIcon = (props: SVGProps<SVGSVGElement>) => <Stroke {...props}><path d="M20 11a8 8 0 1 0-2.3 6.3M20 5v6h-6" /></Stroke>;

/* The items and services named on the photo at the top. */
export const TouchIcon = (props: SVGProps<SVGSVGElement>) => <Stroke {...props}><path d="M18 11v-1a2 2 0 0 0-4 0M14 10V9a2 2 0 0 0-4 0v1M10 9.5V4a2 2 0 0 0-4 0v10M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-6-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" /></Stroke>;
export const PrinterIcon = (props: SVGProps<SVGSVGElement>) => <Stroke {...props}><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 9V3h12v6M6 14h12v8H6z" /></Stroke>;
export const DrawerIcon = (props: SVGProps<SVGSVGElement>) => <Stroke {...props}><path d="M5 10.5 7 5h10l2 5.5M3 10.5h18V19H3zM10 14.75h4" /></Stroke>;
export const SoftwareIcon = (props: SVGProps<SVGSVGElement>) => <Stroke {...props}><path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM8 21h8M12 17v4M6.5 8.5h5v4h-5zM15 8.5h2.5M15 12.5h2.5" /></Stroke>;
export const TruckIcon = (props: SVGProps<SVGSVGElement>) => <Stroke {...props}><path d="M5 18H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v12H9M14 9h3.5l4.5 5v3a1 1 0 0 1-1 1h-2M15 18h-1" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></Stroke>;
export const SettingsIcon = (props: SVGProps<SVGSVGElement>) => <Stroke {...props}><path d="M3 7h9M18 7h3M3 17h3M12 17h9" /><circle cx="15" cy="7" r="3" /><circle cx="9" cy="17" r="3" /></Stroke>;
export const HeadsetIcon = (props: SVGProps<SVGSVGElement>) => <Stroke {...props}><path d="M3 12a9 9 0 0 1 18 0M3 12h3a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM21 12h-3a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2ZM21 16v2a4 4 0 0 1-4 4h-4" /></Stroke>;
export const ShieldIcon = (props: SVGProps<SVGSVGElement>) => <Stroke {...props}><path d="M12 2.5 4.5 5.4v5.9c0 4.7 3.1 8.5 7.5 10.2 4.4-1.7 7.5-5.5 7.5-10.2V5.4ZM8.8 12l2.3 2.3 4.2-4.4" /></Stroke>;

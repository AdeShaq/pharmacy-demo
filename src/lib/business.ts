/**
 * Business details shown across the site. Edit them here.
 * Empty values are hidden, never replaced with made-up ones: fill them in before going live.
 */
export const BUSINESS = {
  name: "Drug Consult Pharmacy",
  shortName: "Drug Consult",
  street: "6 Gbaja",
  area: "Randle, Surulere, Lagos",
  landmark: "Opposite St Anthony Catholic Church",
  mapsUrl: "https://maps.app.goo.gl/hfRVYoHeHbtxpu2B9",
  mapsQuery: "6 Gbaja, Randle, Surulere, Lagos, Nigeria",

  // To fill in:
  phone: "", // e.g. "0803 000 0000"
  whatsapp: "", // international format without +, e.g. "2348030000000"
  email: "",
  hours: [] as [days: string, time: string][], // e.g. [["Monday to Saturday", "8am to 9pm"], ["Sunday", "12pm to 6pm"]]
  pcnLicence: "", // Pharmacy Council of Nigeria premises licence number
  superintendent: "", // name of the superintendent pharmacist
};

export const fullAddress = `${BUSINESS.street}, ${BUSINESS.area}`;
export const mapsEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(BUSINESS.mapsQuery)}&z=16&output=embed`;
export const whatsappUrl = BUSINESS.whatsapp ? `https://wa.me/${BUSINESS.whatsapp}` : "";

export type TamilNaduRegion = "North" | "West" | "Central" | "Delta" | "South";

export interface TamilNaduDistrict {
  name: string;
  region: TamilNaduRegion;
  headquarters: string;
  lat: number;
  lng: number;
  defaultZoom: number;
  notableTowns: string[];
}

export const TAMIL_NADU_OVERVIEW_CENTER = {
  lat: 10.9094,
  lng: 78.3665,
} as const;

export const TAMIL_NADU_OVERVIEW_ZOOM = 7;

export const TAMIL_NADU_BOUNDS = {
  north: 13.56,
  south: 8.07,
  east: 80.35,
  west: 76.22,
} as const;

/**
 * Official 38 districts of Tamil Nadu with headquarters coordinates
 * for map navigation and regional florist discovery.
 */
export const TAMIL_NADU_DISTRICTS: TamilNaduDistrict[] = [
  { name: "Ariyalur", region: "Central", headquarters: "Ariyalur", lat: 11.1401, lng: 79.0786, defaultZoom: 12, notableTowns: ["Jayankondam", "Sendurai", "Udayarpalayam"] },
  { name: "Chengalpattu", region: "North", headquarters: "Chengalpattu", lat: 12.6921, lng: 79.9765, defaultZoom: 12, notableTowns: ["Tambaram", "Pallavaram", "Mahabalipuram", "Maraimalai Nagar"] },
  { name: "Chennai", region: "North", headquarters: "Chennai", lat: 13.0827, lng: 80.2707, defaultZoom: 12, notableTowns: ["T. Nagar", "Adyar", "Anna Nagar", "Velachery", "Mylapore", "Nungambakkam"] },
  { name: "Coimbatore", region: "West", headquarters: "Coimbatore", lat: 11.0168, lng: 76.9558, defaultZoom: 12, notableTowns: ["RS Puram", "Race Course", "Gandhipuram", "Peelamedu", "Saibaba Colony", "Pollachi", "Mettupalayam"] },
  { name: "Cuddalore", region: "North", headquarters: "Cuddalore", lat: 11.748, lng: 79.7714, defaultZoom: 12, notableTowns: ["Chidambaram", "Neyveli", "Panruti", "Vriddhachalam"] },
  { name: "Dharmapuri", region: "West", headquarters: "Dharmapuri", lat: 12.1211, lng: 78.1582, defaultZoom: 12, notableTowns: ["Harur", "Palacode", "Pennagaram"] },
  { name: "Dindigul", region: "Central", headquarters: "Dindigul", lat: 10.3673, lng: 77.9803, defaultZoom: 12, notableTowns: ["Kodaikanal", "Palani", "Oddanchatram", "Nilakottai"] },
  { name: "Erode", region: "West", headquarters: "Erode", lat: 11.341, lng: 77.7172, defaultZoom: 12, notableTowns: ["Gobichettipalayam", "Bhavani", "Perundurai", "Sathyamangalam"] },
  { name: "Kallakurichi", region: "North", headquarters: "Kallakurichi", lat: 11.7383, lng: 78.9639, defaultZoom: 12, notableTowns: ["Tirukkoyilur", "Ulundurpet", "Sankarapuram"] },
  { name: "Kancheepuram", region: "North", headquarters: "Kancheepuram", lat: 12.8342, lng: 79.7036, defaultZoom: 12, notableTowns: ["Sriperumbudur", "Walajabad", "Uthiramerur"] },
  { name: "Kanniyakumari", region: "South", headquarters: "Nagercoil", lat: 8.1833, lng: 77.4119, defaultZoom: 12, notableTowns: ["Nagercoil", "Kanyakumari", "Marthandam", "Thuckalay"] },
  { name: "Karur", region: "Central", headquarters: "Karur", lat: 10.9601, lng: 78.0766, defaultZoom: 12, notableTowns: ["Kulithalai", "Aravakurichi", "Krishnarayapuram"] },
  { name: "Krishnagiri", region: "West", headquarters: "Krishnagiri", lat: 12.5186, lng: 78.2137, defaultZoom: 12, notableTowns: ["Hosur", "Denkanikottai", "Pochampalli"] },
  { name: "Madurai", region: "South", headquarters: "Madurai", lat: 9.9252, lng: 78.1198, defaultZoom: 12, notableTowns: ["Anna Nagar", "KK Nagar", "Mattuthavani", "Thiruparankundram", "Melur"] },
  { name: "Mayiladuthurai", region: "Delta", headquarters: "Mayiladuthurai", lat: 11.1018, lng: 79.6524, defaultZoom: 12, notableTowns: ["Sirkazhi", "Kuthalam", "Tharangambadi"] },
  { name: "Nagapattinam", region: "Delta", headquarters: "Nagapattinam", lat: 10.7672, lng: 79.8449, defaultZoom: 12, notableTowns: ["Velankanni", "Vedaranyam", "Kilvelur"] },
  { name: "Namakkal", region: "West", headquarters: "Namakkal", lat: 11.2189, lng: 78.1674, defaultZoom: 12, notableTowns: ["Tiruchengode", "Rasipuram", "Komarapalayam"] },
  { name: "Nilgiris", region: "West", headquarters: "Udhagamandalam (Ooty)", lat: 11.4102, lng: 76.695, defaultZoom: 12, notableTowns: ["Ooty", "Coonoor", "Kotagiri", "Gudalur"] },
  { name: "Perambalur", region: "Central", headquarters: "Perambalur", lat: 11.2342, lng: 78.882, defaultZoom: 12, notableTowns: ["Veppanthattai", "Kunnam", "Alathur"] },
  { name: "Pudukkottai", region: "Central", headquarters: "Pudukkottai", lat: 10.3797, lng: 78.8208, defaultZoom: 12, notableTowns: ["Aranthangi", "Alangudi", "Iluppur"] },
  { name: "Ramanathapuram", region: "South", headquarters: "Ramanathapuram", lat: 9.3639, lng: 78.8395, defaultZoom: 12, notableTowns: ["Rameswaram", "Paramakudi", "Kilakarai"] },
  { name: "Ranipet", region: "North", headquarters: "Ranipet", lat: 12.927, lng: 79.333, defaultZoom: 12, notableTowns: ["Arcot", "Walajapet", "Arakkonam"] },
  { name: "Salem", region: "West", headquarters: "Salem", lat: 11.6643, lng: 78.146, defaultZoom: 12, notableTowns: ["Fairlands", "Hasthampatti", "Attur", "Mettur", "Yercaud"] },
  { name: "Sivaganga", region: "South", headquarters: "Sivaganga", lat: 9.8433, lng: 78.4809, defaultZoom: 12, notableTowns: ["Karaikudi", "Devakottai", "Manamadurai"] },
  { name: "Tenkasi", region: "South", headquarters: "Tenkasi", lat: 8.9594, lng: 77.3161, defaultZoom: 12, notableTowns: ["Courtallam", "Sankarankovil", "Shenkottai"] },
  { name: "Thanjavur", region: "Delta", headquarters: "Thanjavur", lat: 10.787, lng: 79.1378, defaultZoom: 12, notableTowns: ["Kumbakonam", "Pattukkottai", "Orathanadu"] },
  { name: "Theni", region: "South", headquarters: "Theni", lat: 10.0104, lng: 77.4768, defaultZoom: 12, notableTowns: ["Periyakulam", "Bodinayakanur", "Cumbum", "Uthamapalayam"] },
  { name: "Thoothukudi", region: "South", headquarters: "Thoothukudi", lat: 8.7642, lng: 78.1348, defaultZoom: 12, notableTowns: ["Kovilpatti", "Tiruchendur", "Kayalpattinam"] },
  { name: "Tiruchirappalli", region: "Central", headquarters: "Tiruchirappalli", lat: 10.7905, lng: 78.7047, defaultZoom: 12, notableTowns: ["Srirangam", "Thillai Nagar", "Cantonment", "Manapparai"] },
  { name: "Tirunelveli", region: "South", headquarters: "Tirunelveli", lat: 8.7139, lng: 77.7567, defaultZoom: 12, notableTowns: ["Palayamkottai", "Ambasamudram", "Nanguneri"] },
  { name: "Tirupathur", region: "North", headquarters: "Tirupathur", lat: 12.495, lng: 78.5678, defaultZoom: 12, notableTowns: ["Vaniyambadi", "Ambur", "Jolarpet"] },
  { name: "Tiruppur", region: "West", headquarters: "Tiruppur", lat: 11.1085, lng: 77.3411, defaultZoom: 12, notableTowns: ["Avinashi", "Udumalaipettai", "Dharapuram", "Palladam"] },
  { name: "Tiruvallur", region: "North", headquarters: "Tiruvallur", lat: 13.1438, lng: 79.9089, defaultZoom: 12, notableTowns: ["Avadi", "Ambattur", "Poonamallee", "Gummidipoondi"] },
  { name: "Tiruvannamalai", region: "North", headquarters: "Tiruvannamalai", lat: 12.2253, lng: 79.0747, defaultZoom: 12, notableTowns: ["Arni", "Polur", "Cheyyar"] },
  { name: "Tiruvarur", region: "Delta", headquarters: "Tiruvarur", lat: 10.7725, lng: 79.6368, defaultZoom: 12, notableTowns: ["Mannargudi", "Nannilam", "Thiruthuraipoondi"] },
  { name: "Vellore", region: "North", headquarters: "Vellore", lat: 12.9165, lng: 79.1325, defaultZoom: 12, notableTowns: ["Katpadi", "Sathuvachari", "Gudiyatham"] },
  { name: "Viluppuram", region: "North", headquarters: "Viluppuram", lat: 11.9401, lng: 79.4861, defaultZoom: 12, notableTowns: ["Tindivanam", "Gingee", "Vikravandi"] },
  { name: "Virudhunagar", region: "South", headquarters: "Virudhunagar", lat: 9.568, lng: 77.9624, defaultZoom: 12, notableTowns: ["Sivakasi", "Rajapalayam", "Aruppukottai", "Srivilliputhur"] },
];

export const TAMIL_NADU_REGIONS: TamilNaduRegion[] = [
  "North",
  "West",
  "Central",
  "Delta",
  "South",
];

export function findDistrictByName(name: string): TamilNaduDistrict | undefined {
  const target = name.trim().toLowerCase();
  return TAMIL_NADU_DISTRICTS.find((d) => d.name.toLowerCase() === target);
}

export function matchDistrictFromQuery(query: string): TamilNaduDistrict | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  return (
    TAMIL_NADU_DISTRICTS.find((d) => d.name.toLowerCase() === q) ??
    TAMIL_NADU_DISTRICTS.find((d) => d.headquarters.toLowerCase() === q) ??
    TAMIL_NADU_DISTRICTS.find((d) => d.notableTowns.some((t) => t.toLowerCase() === q)) ??
    TAMIL_NADU_DISTRICTS.find((d) => d.name.toLowerCase().includes(q)) ??
    TAMIL_NADU_DISTRICTS.find((d) => d.notableTowns.some((t) => t.toLowerCase().includes(q)))
  );
}

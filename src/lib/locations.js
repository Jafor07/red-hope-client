import districtsFile from "@/data/districts.json";
import upazilasFile from "@/data/upazilas.json";

/**
 * Bangladesh district and upazila data from nuhil/bangladesh-geocode.
 * Rows are stored inside a `{ type: "table", data: [...] }` wrapper and all
 * ids are strings. English names are saved in MongoDB.
 */
const districtRows =
  districtsFile.find((item) => item.type === "table")?.data ?? [];
const upazilaRows =
  upazilasFile.find((item) => item.type === "table")?.data ?? [];

export const districts = districtRows
  .map((row) => ({ id: String(row.id), name: row.name }))
  .sort((a, b) => a.name.localeCompare(b.name));

const upazilasByDistrictId = new Map();

for (const row of upazilaRows) {
  const districtId = String(row.district_id);
  if (!upazilasByDistrictId.has(districtId)) {
    upazilasByDistrictId.set(districtId, []);
  }
  upazilasByDistrictId.get(districtId).push({
    id: String(row.id),
    name: row.name,
  });
}

for (const list of upazilasByDistrictId.values()) {
  list.sort((a, b) => a.name.localeCompare(b.name));
}

export function getUpazilasByDistrictName(districtName) {
  const district = districts.find((item) => item.name === districtName);
  if (!district) return [];
  return upazilasByDistrictId.get(district.id) ?? [];
}

/** Always validate district and upazila together. */
export function isValidDistrictUpazila(districtName, upazilaName) {
  if (typeof districtName !== "string" || typeof upazilaName !== "string") {
    return false;
  }
  const district = districtName.trim();
  const upazila = upazilaName.trim();
  return getUpazilasByDistrictName(district).some(
    (item) => item.name === upazila,
  );
}

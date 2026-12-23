import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { APIError } from "better-auth/api";
import { BLOOD_GROUPS, PASSWORD_MIN_LENGTH } from "./constants";
import { districts, isValidDistrictUpazila } from "./locations";
import { client, db } from "./mongodb";

const districtNames = districts.map((district) => district.name);

/**
 * Standard Schema validator used by Better Auth when reading additional user
 * fields. Rejects missing or unknown values on the server even when someone
 * calls /api/auth/sign-up/email directly, bypassing the form.
 */
function choiceValidator(allowedValues, label) {
  return {
    input: {
      "~standard": {
        version: 1,
        vendor: "roktosetu",
        validate(value) {
          if (typeof value !== "string" || value.trim().length === 0) {
            return { issues: [{ message: `${label} is required` }] };
          }
          const trimmed = value.trim();
          if (trimmed.length > 80) {
            return { issues: [{ message: `${label} is too long` }] };
          }
          if (!allowedValues.includes(trimmed)) {
            return {
              issues: [{ message: `Choose a valid ${label.toLowerCase()}` }],
            };
          }
          return { value: trimmed };
        },
      },
    },
  };
}

const upazilaValidator = {
  input: {
    "~standard": {
      version: 1,
      vendor: "roktosetu",
      validate(value) {
        if (typeof value !== "string" || value.trim().length === 0) {
          return { issues: [{ message: "Upazila is required" }] };
        }
        const trimmed = value.trim();
        if (trimmed.length > 80) {
          return { issues: [{ message: "Upazila is too long" }] };
        }
        return { value: trimmed };
      },
    },
  },
};

function isValidName(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  return trimmed.length >= 2 && trimmed.length <= 80;
}

function isValidImageUrl(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > 500) return false;
  try {
    const url = new URL(trimmed);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Last line of defence before a user row is written. Even if someone calls
 * the Better Auth HTTP endpoints directly, skipping our forms, the account
 * rules still hold:
 *   - new accounts are always role "donor" and status "active"
 *   - the name, avatar URL and district/upazila pair must be valid
 *   - profile updates can never touch role or status
 */
function validateUserFields(data, { requireAll }) {
  const next = { ...data };
  delete next.role;
  delete next.status;

  // Better Auth's /update-user route passes every optional field it supports,
  // so a partial update can arrive with `image: undefined`. Drop undefined
  // values first, otherwise "image" would look present but be invalid.
  for (const key of Object.keys(next)) {
    if (next[key] === undefined) delete next[key];
  }

  if (requireAll || "name" in next) {
    if (!isValidName(next.name)) {
      throw APIError.from("BAD_REQUEST", {
        message: "Name must be 2 to 80 characters",
      });
    }
    next.name = next.name.trim();
  }

  if (requireAll || "image" in next) {
    if (!isValidImageUrl(next.image)) {
      throw APIError.from("BAD_REQUEST", {
        message: "A valid profile photo is required",
      });
    }
    next.image = next.image.trim();
  }

  if (requireAll || "district" in next || "upazila" in next) {
    if (!isValidDistrictUpazila(next.district, next.upazila)) {
      throw APIError.from("BAD_REQUEST", {
        message: "Upazila does not belong to the selected district",
      });
    }
    next.district = next.district.trim();
    next.upazila = next.upazila.trim();
  }

  return next;
}

export const auth = betterAuth({
  baseURL: (process.env.BETTER_AUTH_URL || "").replace(/\/+$/, ""),
  database: mongodbAdapter(db, { client }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: PASSWORD_MIN_LENGTH,
  },
  user: {
    additionalFields: {
      bloodGroup: {
        type: "string",
        required: true,
        validator: choiceValidator(BLOOD_GROUPS, "Blood group"),
      },
      district: {
        type: "string",
        required: true,
        validator: choiceValidator(districtNames, "District"),
      },
      upazila: {
        type: "string",
        required: true,
        validator: upazilaValidator,
      },
      // input: false means nobody can set these from the browser:
      // new accounts are always donor + active.
      role: { type: "string", defaultValue: "donor", input: false },
      status: { type: "string", defaultValue: "active", input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const data = validateUserFields(user, { requireAll: true });
          // New accounts always start as active donors.
          return { data: { ...data, role: "donor", status: "active" } };
        },
      },
      update: {
        before: async (user) => {
          return { data: validateUserFields(user, { requireAll: false }) };
        },
      },
    },
  },
  plugins: [jwt()],
});

import { ViolationType } from "@prisma/client";

export function penaltyForViolationDzd(type: ViolationType) {
  // MVP fixed amounts (edit to match Algerian regulations)
  switch (type) {
    case ViolationType.NO_SEATBELT:
      return 2000;
    case ViolationType.PHONE_USE:
      return 5000;
    default:
      return 3000;
  }
}


export {
  default as pressureEvents,
  angryClientEvents,
  scopeChangeEvents,
  technicalBlockerEvents,
} from "./pressure-events";

// Scenario JSON imports
import fintechReporting from "./fintech-reporting.json";
import ecommerceReturns from "./ecommerce-returns.json";
import healthAppointment from "./health-appointment.json";

export const scenarios = [fintechReporting, ecommerceReturns, healthAppointment] as const;
export { fintechReporting, ecommerceReturns, healthAppointment };

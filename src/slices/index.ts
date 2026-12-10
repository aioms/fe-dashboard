import { combineReducers } from "redux";

// Front
import LayoutReducer from "./layouts/reducer";

// login
import LoginReducer from "./auth/login/reducer";

// userProfile
import ProfileReducer from "./auth/profile/reducer";

// User Reducer
import UserReducer from "./users/reducer";

// Product Reducer
import ProductReducer from "./products/reducer";

// Receipt Reducer
import ReceiptImportReducer from "./receipt-import/reducer";
import ReceiptReturnReducer from "./receipt-return/reducer";
import ReceiptCheckReducer from "./receipt-check/reducer";
import ReceiptPaymentReducer from "./receipt-payment/reducer";

// Supplier Reducer
import SupplierReducer from "./supplier/reducer";
import CustomerReducer from "./customer/reducer";
import OrderReducer from "./order/reducer";
import AiConnectionReducer from "./ai-connection/reducer";
import FinanceOverviewReducer from "./financeOverview/reducer";
import InventoryAnalysisReducer from "./inventoryAnalysis/reducer";

const rootReducer = combineReducers({
  Layout: LayoutReducer,
  Login: LoginReducer,
  Profile: ProfileReducer,
  Users: UserReducer,
  Products: ProductReducer,
  ReceiptImport: ReceiptImportReducer,
  ReceiptReturn: ReceiptReturnReducer,
  ReceiptCheck: ReceiptCheckReducer,
  ReceiptPayment: ReceiptPaymentReducer,
  Supplier: SupplierReducer,
  Customer: CustomerReducer,
  Order: OrderReducer,
  AiConnection: AiConnectionReducer,
  FinanceOverview: FinanceOverviewReducer,
  InventoryAnalysis: InventoryAnalysisReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export default rootReducer;

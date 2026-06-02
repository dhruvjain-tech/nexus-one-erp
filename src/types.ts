/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  SUPER_ADMIN = "Super Admin",
  CEO = "CEO",
  CFO = "CFO",
  COO = "COO",
  CTO = "CTO",
  FINANCE_MANAGER = "Finance Manager",
  SALES_MANAGER = "Sales Manager",
  HR_MANAGER = "HR Manager",
  INVENTORY_MANAGER = "Inventory Manager",
  EMPLOYEE = "Employee",
  SYS_CEO = "SYS_CEO",
  ACCOUNTANT = "ACCOUNTANT",
  AUDITOR = "AUDITOR"
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  token?: string;
  companyId?: string;
}

export interface Company {
  id: string;
  name: string;
  ticker?: string;
  industry: string;
  foundedYear: number;
  contactEmail: string;
  headquarters: string;
}

export interface Branch {
  id: string;
  companyId: string;
  name: string;
  city: string;
  country: string;
  managerName: string;
}

export interface Department {
  id: string;
  branchId: string;
  name: string;
  budget: number;
  managerName: string;
}

export interface BusinessUnit {
  id: string;
  companyId: string;
  name: string;
  division: string;
  revenueTarget: number;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  branch: string;
  salary: number;
  status: "Active" | "On Leave" | "Suspended" | "Terminated";
  joinDate: string;
}

export interface Transaction {
  id: string;
  type: "INCOME" | "EXPENSE";
  amount: number;
  category: string;
  description: string;
  date: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  branchId: string;
  departmentId: string;
}

export interface Deal {
  id: string;
  title: string;
  value: number;
  stage: "LEAD" | "QUALIFIED" | "PROPOSAL" | "NEGOTIATION" | "WON" | "LOST";
  clientName: string;
  ownerName: string;
  probability: number; // percentage
  date: string;
}

export interface PurchaseOrder {
  id: string;
  vendorId: string;
  vendorName: string;
  item: string;
  quantity: number;
  unitPrice: number;
  totalValue: number;
  status: "PENDING" | "APPROVED" | "RECEIVED" | "CANCELLED";
  date: string;
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  quantity: number;
  minStock: number;
  price: number;
  unit: string;
  warehouse: string;
}

export interface Vendor {
  id: string;
  name: string;
  contact: string;
  email: string;
  rating: number; // 0-5
  activeOrdersCount: number;
  balance: number;
}

export interface SystemNotification {
  id: string;
  title: string;
  description: string;
  category: "FINANCE" | "SALES" | "PROCUREMENT" | "HR" | "SYSTEM";
  read: boolean;
  date: string;
}

export interface SystemActivity {
  id: string;
  userEmail: string;
  userName: string;
  action: string;
  details: string;
  date: string;
}

export interface Customer {
  id: string;
  name: string;
  category: "Enterprise" | "Mid-Market" | "SMB" | "Strategic";
  industry: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  revenuePotential: number;
  riskScore: number; // 0 to 100
  customerLifetimeValue: number;
  segmentation: "Platinum" | "Gold" | "Silver" | "Bronze";
  history: Array<{ date: string; action: string; details: string; value?: number }>;
  contacts: Array<{ name: string; email: string; phone: string; role: string }>;
  companyDetails: { address: string; country: string; registrationNum: string };
  purchaseHistory: Array<{ orderId: string; date: string; amount: number; items?: string }>;
}

export interface Lead {
  id: string;
  title: string;
  clientName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  source: string;
  assignedTo: string;
  status: "New" | "Contacted" | "Qualified" | "Proposal Sent" | "Won" | "Lost";
  notes: string;
  createdDate: string;
  revenuePotential: number;
}

export interface Quotation {
  id: string;
  title: string;
  customerId: string;
  customerName: string;
  items: Array<{ sku: string; name: string; quantity: number; unitPrice: number; total: number }>;
  discountPct: number;
  taxPct: number;
  subtotal: number;
  totalValue: number;
  status: "Draft" | "Pending Approval" | "Approved" | "Quote Sent" | "Won" | "Declined";
  validUntil: string;
  createdDate: string;
  approvedBy?: string;
}

export interface SalesOrder {
  id: string;
  customerId: string;
  customerName: string;
  items: Array<{ sku: string; name: string; quantity: number; unitPrice: number; total: number }>;
  totalValue: number;
  status: "Draft" | "Pending" | "Approved" | "Processing" | "Shipped" | "Delivered" | "Closed";
  createdDate: string;
  requiredDate: string;
  assignedBranch: string;
  billingStatus: "Unbilled" | "Partially Billed" | "Fully Billed";
  deliveryStatus: "Unshipped" | "Scheduled" | "Shipped" | "Delivered";
}

export interface Delivery {
  id: string;
  salesOrderId: string;
  customerName: string;
  scheduledDate: string;
  shippedDate?: string;
  trackingNumber?: string;
  status: "Scheduled" | "Shipped" | "Delivered" | "Cancelled";
  notes?: string;
  confirmedDate?: string;
  history: Array<{ date: string; status: string; remarks: string }>;
}

export interface BillingInvoice {
  id: string;
  invoiceType: "INVOICE" | "CREDIT" | "DEBIT";
  salesOrderId: string;
  customerId: string;
  customerName: string;
  amount: number;
  dueDate: string;
  date: string;
  status: "PENDING" | "PAID";
}

// ==================================================================
// SAP PP - PRODUCTION PLANNING SUITE TYPES
// ==================================================================

export interface ProductMaster {
  id: string;
  sku: string;
  name: string;
  category: "Finished Good" | "Semi-Finished Good" | "Raw Material" | "Sub-Assembly";
  lifecycleStage: "Development" | "Active" | "Phase-Out" | "Obsolete";
  variants: string[]; // e.g., ["Color: Blue", "Size: Large"]
  specifications: {
    weight?: string;
    dimensions?: string;
    materialGrade?: string;
    operatingTemp?: string;
    powerRequirements?: string;
  };
  price: number;
  unit: string;
  createdDate: string;
}

export interface BOMComponent {
  id: string;
  sku: string;
  name: string;
  quantityRequired: number; // base quantity required for 1 unit of parent
  unit: string;
  wastePercentage: number; // material consumption rule: allowance for scrap
  isCritical: boolean;
}

export interface BillOfMaterials {
  id: string;
  productSku: string;
  productName: string;
  version: string;
  components: BOMComponent[];
  approved: boolean;
  approvedBy?: string;
  approvedDate?: string;
  lastUpdated: string;
  level: number; // Multi-level depth
}

export interface RoutingOperation {
  stepNumber: number;
  workCenterId: string;
  workCenterName: string;
  operationName: string;
  setupTimeMinutes: number;
  runTimeMinutesPerUnit: number;
  laborHoursRequired: number;
  sequenceOrder: number;
}

export interface ProductionRouting {
  id: string;
  productSku: string;
  productName: string;
  operations: RoutingOperation[];
  estimatedLeadTimeMinutes: number;
  isApproved: boolean;
  lastUpdated: string;
}

export interface WorkCenter {
  id: string;
  name: string;
  type: "AssemblyLine" | "Machining" | "Packaging" | "QualityControl" | "Testing";
  machineAllocation: Array<{ id: string; name: string; status: "OPERATIONAL" | "MAINTENANCE" | "RESERVED" | "OFFLINE" }>;
  totalCapacityHoursPerDay: number;
  allocatedCapacityHours: number;
  maintenanceStatus: "GO" | "WARNING" | "CRITICAL";
  lastMaintenanceDate: string;
  efficiencyRate: number; // percentage (e.g. 95)
}

export type ProductionOrderStatus = "Planned" | "Released" | "In Production" | "Quality Check" | "Completed" | "Closed";

export interface ProductionOrder {
  id: string;
  orderNumber: string;
  productSku: string;
  productName: string;
  quantityPlanned: number;
  quantityCompleted: number;
  startDate: string;
  endDate: string;
  status: ProductionOrderStatus;
  workCenterAllocations: string[]; // List of WorkCenter names
  bomVersionUsed: string;
  routingIdUsed: string;
  allocatedPersonnelIds: string[];
  allocatedPersonnelNames: string[];
  manufacturingCost: {
    materialCost: number;
    laborCost: number;
    overheadCost: number;
    totalCost: number;
  };
}

export interface MrpPlanning {
  id: string;
  createdDate: string;
  productSku: string;
  productName: string;
  currentInventory: number;
  safetyStock: number;
  forecastDemand: number;
  shortageAmount: number;
  productionRequirement: number;
  recommendedAction: "CREATE_PRODUCTION_ORDER" | "PURCHASE_RAW_MATERIAL" | "TRANSFER_STOCK" | "MONITOR";
  itemStatus: "OK" | "SHORTAGE_RISK" | "CRITICAL_SHORTAGE";
}

export interface QualityInspection {
  id: string;
  productionOrderId: string;
  productSku: string;
  productName: string;
  inspectorName: string;
  checklist: Array<{ checkPoint: string; passed: boolean; remarks?: string }>;
  defectCount: number;
  defectCategory?: "Cosmetic" | "Structural" | "Functional" | "None";
  qualityScore: number; // 0 to 100
  status: "Passed" | "Rejected" | "Pending quarantine";
  correctiveActions?: string;
  inspectionDate: string;
}

export interface ProductionCalendarShift {
  id: string;
  date: string;
  shiftType: "Morning" | "Evening" | "Night";
  machineSchedules: Array<{ machineId: string; machineName: string; orderId: string; hoursAllocated: number }>;
  personnelSchedules: Array<{ employeeId: string; employeeName: string; taskRole: string }>;
  scheduledOutputUnits: number;
}

// ==================================================================
// PHASE 7 - AI EXECUTIVE BOARD TYPES
// ==================================================================

export type AIExecutiveId = "ceo" | "cfo" | "coo" | "cto" | "chro" | "cmo" | "cro" | "procurement" | "plant";

export interface AIExecutive {
  id: AIExecutiveId;
  name: string;
  role: string;
  avatar: string;
  color: string;
  department: string;
  focus: string;
  bio: string;
}

export interface BoardMessage {
  id: string;
  senderId: AIExecutiveId | "user";
  senderName: string;
  senderRole: string;
  avatar: string;
  text: string;
  date: string;
}

export interface BoardMeetingActionItem {
  id: string;
  title: string;
  assignedTo: string;
  status: "Pending" | "In Progress" | "Completed";
}

export interface BoardMeetingVote {
  option: string;
  votesCount: number;
  castedBy: string[];
}

export interface BoardMeeting {
  id: string;
  title: string;
  status: "Scheduled" | "Completed";
  topic: string;
  date: string;
  time: string;
  attendees: string[];
  discussions: BoardMessage[];
  minutes: string;
  actionItems: BoardMeetingActionItem[];
  votes: BoardMeetingVote[];
}

export interface BoardRecommendation {
  id: string;
  executiveId: AIExecutiveId;
  executiveName: string;
  executiveRole: string;
  type: "Daily" | "Weekly" | "Monthly";
  title: string;
  description: string;
  status: "Proposed" | "Approved" | "Rejected";
  impactScore: number; // 0-100
  department: string;
  createdDate: string;
}

export interface BoardDecision {
  id: string;
  title: string;
  description: string;
  proposedBy: string;
  proposedRole: string;
  votedOptions: BoardMeetingVote[];
  status: "Draft" | "Voting" | "Passed" | "Rejected" | "Implemented";
  outcome: string;
  createdDate: string;
}

export interface BoardTask {
  id: string;
  title: string;
  description: string;
  assignedTo: string; // e.g., "AI CTO" or employee's name
  department: string;
  priority: "Low" | "Medium" | "High" | "Critical";
  status: "Unassigned" | "Pending" | "In Progress" | "Completed";
  progress: number;
  followUpLogs: string[];
  dueDate: string;
}

export interface BoardRisk {
  id: string;
  category: "Financial" | "Operational" | "Workforce" | "Supply Chain" | "Revenue";
  title: string;
  description: string;
  score: number; // 0-100
  mitigationPlan: string;
  status: "Active" | "Mitigating" | "Resolved";
  reportedBy: string;
  date: string;
}



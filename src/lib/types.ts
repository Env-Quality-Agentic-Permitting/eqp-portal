/** Workflow state attached to a permit */
export interface WorkflowState {
  id?: string;
  code: string;
  label: string;
  state_type: string;
  sla_days?: number;
  assignee_role?: string;
  agent_action?: string;
}

/** Workflow transition available from current state */
export interface WorkflowTransition {
  id: string;
  label: string;
  trigger_type: string;
  requires_comment: boolean;
  requires_approval?: boolean;
}

/** Permit type metadata */
export interface PermitType {
  id: string;
  code: string;
  name: string;
  short_code?: string;
  description?: string;
  category?: string;
  division?: string;
  bureau?: string;
}

/** Permit record from the list endpoint */
export interface Permit {
  id: string;
  reference_number: string;
  jurisdiction_code: string;
  permit_type_code: string;
  intent_statement?: string;
  submitted_at?: string;
  created_at: string;
  updated_at: string;
  application_data?: Record<string, unknown>;
  current_state: WorkflowState | null;
  permit_type?: PermitType;
}

/** Enriched permit from the detail endpoint */
export interface EnrichedPermit extends Permit {
  available_transitions: WorkflowTransition[];
}

/** Workflow history entry */
export interface WorkflowHistoryEntry {
  id?: string;
  from_state: { code: string; label: string } | null;
  to_state: { code: string; label: string };
  trigger_type: string;
  comment?: string;
  transitioned_at: string;
}

/** Document attached to a permit */
export interface PermitDocument {
  id: string;
  permit_id: string;
  filename: string;
  storage_path: string;
  mime_type: string;
  size_bytes: number;
  submission_round: number;
  uploaded_at: string;
}

/** Agent analysis report */
export interface AgentReport {
  id: string;
  permit_id: string;
  submission_round: number;
  summary_text: string;
  completeness_assessment?: string;
  recommended_action?: string;
  compliance_flags: ComplianceFlag[];
  created_at: string;
}

/** Compliance flag from agent analysis */
export interface ComplianceFlag {
  id?: string;
  flag_type?: string;
  severity: string;
  description: string;
  citation?: string;
  field_reference?: string;
}

/** DynamicForm schema definition */
export interface FormField {
  id: string;
  type: string;
  label: string;
  required?: boolean;
  placeholder?: string;
  help?: string;
  options?: Array<{ value: string; label: string }>;
  validation?: Record<string, unknown>;
  width?: string;
  visible_when?: Record<string, unknown>;
}

export interface FormSection {
  id: string;
  title: string;
  description?: string;
  type?: string;
  min_entries?: number;
  max_entries?: number;
  add_button_label?: string;
  summary_template?: string;
  visible_when?: Record<string, unknown>;
  fields: FormField[];
  child_sections?: FormSection[];
}

export interface AttachmentDef {
  id: string;
  label: string;
  required: boolean;
  accepted_types: string[];
  max_size_mb: number;
  help?: string;
  regulatory_reference?: string;
}

export interface CertificationDef {
  id: string;
  title: string;
  text: string;
  legal_notice?: string;
  audit_trail: boolean;
  signer_requirements: Array<{
    role: string;
    description: string;
    capture_fields: string[];
  }>;
}

export interface FormDefinition {
  title: string;
  description?: string;
  sections: FormSection[];
  attachments?: AttachmentDef[];
  certification?: CertificationDef;
}

/** File selected in DynamicForm, pending upload after permit creation */
export interface SelectedFile {
  attachmentId: string;
  file: File;
}

/** User profile */
export interface UserProfile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  organization_name?: string | null;
  organization_type?: string | null;
  mailing_address?: string | null;
}

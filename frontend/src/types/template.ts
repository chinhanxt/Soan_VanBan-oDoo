export interface ViewConfig {
  show_national_emblem: boolean;
  show_motto: boolean;
  show_doc_number: boolean;
  show_issuing_body: boolean;
  show_location_date: boolean;
  show_recipient_top: boolean;
  show_legal_basis: boolean;
  show_abstract: boolean;
  show_recipient_bottom: boolean;
  show_signature: boolean;
}

export interface HeaderFooter {
  doc_type: string;
  doc_type_custom_name?: string;
  parent_agency?: string;
  issuing_agency: string;
  national_name: string;
  motto: string;
  signer_title: string;
  signer_name: string;
  default_recipients: string;
}

export interface Variable {
  id?: string;
  variable_key: string;
  label: string;
  data_type: 'short_text' | 'long_text' | 'date' | 'number';
  is_required: boolean;
}

export interface PromptConfig {
  system_prompt: string;
  enable_custom_instructions: boolean;
}

export interface Template {
  id: string;
  name: string;
  description?: string;
  category: string;
  default_abstract?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  view_config?: ViewConfig;
  header_footer?: HeaderFooter;
  variables?: Variable[];
  prompt?: PromptConfig;
}

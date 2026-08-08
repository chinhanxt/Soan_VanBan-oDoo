export interface RecipientOption {
  id: string;
  label: string;
  selected: boolean;
}

export interface SystemTemplateItem {
  id: string;
  name: string;
  category: string;
  typeBadge: string;
  documentType: string;
  description: string;
  abstract: string;
  bodyParagraphs: string[];
  parentAgency?: string;
  issuingAgency?: string;
  location?: string;
  documentSymbol?: string;
  signerTitle?: string;
  signerName?: string;
  defaultRecipients?: string;
  showLegalBasis?: boolean;
  showRecipientTop?: boolean;
}

export interface DraftingMetadata {
  aiTemplate: string;
  documentForm: string;
  documentType: string;
  typeBadge: string;
  parentAgency: string;
  unitCode: string;
  issuingAgency: string;
  isJointDocument: boolean;
  location: string;
  issueDate: string;
  documentNumber: string;
  documentSymbol: string;
  headerRatio: number; // percentage for parent vs national motto (default 40 = 40/60)
  recipients: RecipientOption[];
  customRecipients: string[];
  signerTitle: string;
  signerName: string;
  documentAbstract?: string;
  documentBodyParagraphs?: string[];
  defaultRecipientsText?: string;
  showLegalBasis?: boolean;
  showRecipientTop?: boolean;
}

export interface AICreationFormData {
  organizationName: string;
  purposeAndMainContent: string;
  targetAudience: string;
  legalBasis: string;
  structureDescription: string;
  attachedFiles: File[];
}

export interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
}

export interface FormattingState {
  isBold: boolean;
  isItalic: boolean;
  isUnderline: boolean;
  headingLevel: 'normal' | 'h2' | 'h3';
  align: 'left' | 'center' | 'right' | 'justify';
  listType: 'none' | 'bullet' | 'number';
}

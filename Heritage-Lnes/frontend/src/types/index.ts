export type User = {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'admin' | 'curator' | 'archivist' | 'researcher' | 'conservator' | 'public';
  institution?: number | null;
  institution_name?: string;
  title?: string;
  bio?: string;
};

export type Institution = { id:number; name:string; slug:string; type:string; description:string; location:string; website:string; contact_email:string; is_public:boolean; collections_count?:number; };
export type Collection = { id:number; name:string; description:string; institution:number; institution_name?:string; department?:number|null; is_public:boolean; };
export type ArtifactCategory = { id:number; name:string; description:string; };
export type ArtifactImage = { id:number; image:string; caption:string; is_primary:boolean; };
export type Artifact = {
  id:number; institution:number; institution_name?:string; collection?:number|null; collection_name?:string;
  category?:number|null; category_name?:string; accession_number:string; title:string; description:string;
  estimated_period:string; origin_location:string; cultural_classification:string; material:string; dimensions:string;
  discovery_info:string; current_location:string; condition:string; status:string; is_public:boolean;
  images?:ArtifactImage[]; created_at?:string;
};
export type ProvenanceRecord = { id:number; artifact:number; event_type:string; event_date?:string|null; event_date_text:string; from_entity:string; to_entity:string; location:string; description:string; source_reference:string; is_verified:boolean; created_at?:string; };
export type RestorationTask = { id:number; artifact:number; artifact_title?:string; title:string; description:string; treatment_plan:string; materials_used:string; assigned_to?:number|null; assigned_to_name?:string; status:string; scheduled_date?:string|null; completed_date?:string|null; expert_approval:boolean; approval_notes:string; };
export type Exhibition = { id:number; institution:number; institution_name?:string; title:string; slug:string; summary:string; description:string; curator_notes:string; status:string; is_public:boolean; start_date?:string|null; end_date?:string|null; exhibition_artifacts?:any[]; };
export type OCRJob = { id:number; title:string; status:string; source_file:string; extracted_text:string; summary:string; detected_language:string; confidence_note:string; warnings?:string[]; created_at?:string; artifact?:number|null; };
export type AIResult = { id:number; artifact?:number|null; status:string; predicted_category:string; confidence:number|null; suggested_description:string; extracted_features:any; warnings?:string[]; model_name:string; created_at?:string; uploaded_image?:string|null; };

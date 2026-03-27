export type ExperienceEntry = {
  id: string
  role: string
  company: string
  description: string
  proof_link?: string
  start_date: string
  end_date?: string
}

export type EducationEntry = {
  id: string
  degree: string
  institution: string
  year: string
}

export type CertificateEntry = {
  id: string
  name: string
  issuer: string
  year: string
  url?: string
}

export type SocialLinks = {
  github?: string
  linkedin?: string
  twitter?: string
  website?: string
}

export type Profile = {
  id: string
  full_name: string | null
  bio: string | null
  headline: string | null
  avatar_url: string | null
  cover_url: string | null
  time_balance: string
  skill_level: number | null
  experience: ExperienceEntry[]
  education: EducationEntry[]
  certificates: CertificateEntry[]
  social_links: SocialLinks
}

export type Skill = {
  id: string
  user_id: string
  name: string
  category: string
  is_verified: boolean
  proof?: string
  description?: string
}

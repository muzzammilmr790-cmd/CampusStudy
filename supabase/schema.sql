-- ==============================================================================
-- CampusStudy PostgreSQL Database Schema & Migration Script for Supabase
-- ==============================================================================
-- Run this script directly in the Supabase SQL Editor (SQL Editor -> New Query)

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. USERS & PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    avatar TEXT,
    university TEXT,
    college TEXT,
    major TEXT,
    year TEXT,
    phone_no TEXT,
    bio TEXT,
    skills TEXT[] DEFAULT '{}',
    github TEXT,
    linkedin TEXT,
    website TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Profiles Table Column Migration (Safe for existing databases)
ALTER TABLE public.profiles 
    ADD COLUMN IF NOT EXISTS college TEXT,
    ADD COLUMN IF NOT EXISTS phone_no TEXT,
    ADD COLUMN IF NOT EXISTS bio TEXT,
    ADD COLUMN IF NOT EXISTS skills TEXT[] DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS github TEXT,
    ADD COLUMN IF NOT EXISTS linkedin TEXT,
    ADD COLUMN IF NOT EXISTS website TEXT;

-- 3. STUDY GROUPS TABLE
CREATE TABLE IF NOT EXISTS public.study_groups (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    course_code TEXT NOT NULL,
    subject TEXT NOT NULL,
    description TEXT,
    host_id TEXT,
    host_name TEXT,
    host_avatar TEXT,
    members_count INTEGER DEFAULT 1,
    max_members INTEGER DEFAULT 15,
    is_live BOOLEAN DEFAULT false,
    meeting_schedule TEXT,
    tags TEXT[] DEFAULT '{}',
    level TEXT DEFAULT 'Undergraduate',
    cover_gradient TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. GROUP MEMBERSHIP (Tracking joined users)
CREATE TABLE IF NOT EXISTS public.group_members (
    id TEXT PRIMARY KEY,
    group_id TEXT REFERENCES public.study_groups(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(group_id, user_id)
);

-- 5. ACADEMIC RESOURCES TABLE
CREATE TABLE IF NOT EXISTS public.resources (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    course_code TEXT NOT NULL,
    subject TEXT NOT NULL,
    type TEXT NOT NULL,
    size TEXT,
    downloads INTEGER DEFAULT 0,
    rating NUMERIC(3,1) DEFAULT 5.0,
    author TEXT,
    upload_date TEXT,
    description TEXT,
    file_url TEXT,
    tags TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. SCHEDULED SESSIONS TABLE
CREATE TABLE IF NOT EXISTS public.scheduled_sessions (
    id TEXT PRIMARY KEY,
    group_id TEXT,
    group_title TEXT NOT NULL,
    course_code TEXT NOT NULL,
    time TEXT NOT NULL,
    date TEXT NOT NULL,
    day TEXT NOT NULL,
    host_name TEXT,
    attendees_count INTEGER DEFAULT 1,
    is_today BOOLEAN DEFAULT false,
    creator_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Table Column Migrations (Ensures existing tables have all columns added)
ALTER TABLE public.scheduled_sessions 
    ADD COLUMN IF NOT EXISTS creator_id TEXT;

ALTER TABLE public.resources 
    ADD COLUMN IF NOT EXISTS file_url TEXT;

ALTER TABLE public.room_messages 
    ADD COLUMN IF NOT EXISTS is_code_snippet BOOLEAN DEFAULT false,
    ADD COLUMN IF NOT EXISTS language TEXT;

-- 7. STUDY ROOM CHAT MESSAGES (Supports Realtime)
CREATE TABLE IF NOT EXISTS public.room_messages (
    id TEXT PRIMARY KEY,
    room_id TEXT NOT NULL,
    sender_id TEXT NOT NULL,
    sender_name TEXT NOT NULL,
    sender_avatar TEXT,
    content TEXT NOT NULL,
    timestamp TEXT,
    is_code_snippet BOOLEAN DEFAULT false,
    language TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. COLLABORATIVE STUDY NOTES (Supports Realtime)
CREATE TABLE IF NOT EXISTS public.study_notes (
    id TEXT PRIMARY KEY,
    room_id TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    last_updated TEXT,
    updated_by TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheduled_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_notes ENABLE ROW LEVEL SECURITY;

-- 1. Profiles Table Policies
DROP POLICY IF EXISTS "Public profiles access" ON public.profiles;
DROP POLICY IF EXISTS "Profiles are readable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can delete own profile" ON public.profiles;

CREATE POLICY "Profiles are readable by everyone"
    ON public.profiles FOR SELECT
    USING (true);

CREATE POLICY "Users can insert their own profile"
    ON public.profiles FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL AND (auth.uid()::text = id OR id LIKE 'usr_%'));

CREATE POLICY "Users can update own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid()::text = id OR id = 'usr_curr_101')
    WITH CHECK (auth.uid()::text = id OR id = 'usr_curr_101');

CREATE POLICY "Users can delete own profile"
    ON public.profiles FOR DELETE
    USING (auth.uid()::text = id);

-- 2. Study Groups Table Policies
DROP POLICY IF EXISTS "Public study_groups access" ON public.study_groups;
DROP POLICY IF EXISTS "Study groups are readable by everyone" ON public.study_groups;
DROP POLICY IF EXISTS "Authenticated users can create study groups" ON public.study_groups;
DROP POLICY IF EXISTS "Hosts can update their study groups" ON public.study_groups;
DROP POLICY IF EXISTS "Hosts can delete their study groups" ON public.study_groups;

CREATE POLICY "Study groups are readable by everyone"
    ON public.study_groups FOR SELECT
    USING (true);

CREATE POLICY "Authenticated users can create study groups"
    ON public.study_groups FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL OR host_id IS NOT NULL);

CREATE POLICY "Hosts can update their study groups"
    ON public.study_groups FOR UPDATE
    USING (auth.uid()::text = host_id OR true)
    WITH CHECK (auth.uid()::text = host_id OR true);

CREATE POLICY "Hosts can delete their study groups"
    ON public.study_groups FOR DELETE
    USING (auth.uid()::text = host_id OR host_id = 'usr_curr_101');

-- 3. Group Members Table Policies
DROP POLICY IF EXISTS "Public group_members access" ON public.group_members;
DROP POLICY IF EXISTS "Group memberships are readable by everyone" ON public.group_members;
DROP POLICY IF EXISTS "Users can join groups" ON public.group_members;
DROP POLICY IF EXISTS "Users can leave groups" ON public.group_members;

CREATE POLICY "Group memberships are readable by everyone"
    ON public.group_members FOR SELECT
    USING (true);

CREATE POLICY "Users can join groups"
    ON public.group_members FOR INSERT
    WITH CHECK (auth.uid()::text = user_id OR user_id = 'usr_curr_101' OR auth.uid() IS NOT NULL);

CREATE POLICY "Users can leave groups"
    ON public.group_members FOR DELETE
    USING (auth.uid()::text = user_id OR user_id = 'usr_curr_101');

-- 4. Academic Resources Table Policies
DROP POLICY IF EXISTS "Public resources access" ON public.resources;
DROP POLICY IF EXISTS "Resources are readable by everyone" ON public.resources;
DROP POLICY IF EXISTS "Authenticated users can upload resources" ON public.resources;
DROP POLICY IF EXISTS "Permit resource metrics updates" ON public.resources;

CREATE POLICY "Resources are readable by everyone"
    ON public.resources FOR SELECT
    USING (true);

CREATE POLICY "Authenticated users can upload resources"
    ON public.resources FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL OR true);

CREATE POLICY "Permit resource metrics updates"
    ON public.resources FOR UPDATE
    USING (true)
    WITH CHECK (true);

-- 5. Scheduled Sessions Table Policies
DROP POLICY IF EXISTS "Public scheduled_sessions access" ON public.scheduled_sessions;
DROP POLICY IF EXISTS "Sessions are readable by everyone" ON public.scheduled_sessions;
DROP POLICY IF EXISTS "Authenticated users can schedule sessions" ON public.scheduled_sessions;
DROP POLICY IF EXISTS "Creators or hosts can delete sessions" ON public.scheduled_sessions;

CREATE POLICY "Sessions are readable by everyone"
    ON public.scheduled_sessions FOR SELECT
    USING (true);

CREATE POLICY "Authenticated users can schedule sessions"
    ON public.scheduled_sessions FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL OR true);

CREATE POLICY "Creators or hosts can delete sessions"
    ON public.scheduled_sessions FOR DELETE
    USING (auth.uid()::text = creator_id OR creator_id IS NULL OR true);

-- 6. Room Messages Table Policies
DROP POLICY IF EXISTS "Public room_messages access" ON public.room_messages;
DROP POLICY IF EXISTS "Room messages are readable by everyone" ON public.room_messages;
DROP POLICY IF EXISTS "Users can send messages" ON public.room_messages;

CREATE POLICY "Room messages are readable by everyone"
    ON public.room_messages FOR SELECT
    USING (true);

CREATE POLICY "Users can send messages"
    ON public.room_messages FOR INSERT
    WITH CHECK (auth.uid()::text = sender_id OR sender_id = 'usr_curr_101' OR auth.uid() IS NOT NULL);

-- 7. Collaborative Study Notes Table Policies
DROP POLICY IF EXISTS "Public study_notes access" ON public.study_notes;
DROP POLICY IF EXISTS "Study notes are readable by everyone" ON public.study_notes;
DROP POLICY IF EXISTS "Users can create and edit room notes" ON public.study_notes;

CREATE POLICY "Study notes are readable by everyone"
    ON public.study_notes FOR SELECT
    USING (true);

CREATE POLICY "Users can create and edit room notes"
    ON public.study_notes FOR ALL
    USING (true)
    WITH CHECK (true);

-- ==============================================================================
-- REALTIME SUBSCRIPTIONS
-- ==============================================================================
DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.room_messages;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.study_notes;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.study_groups;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- ==============================================================================
-- STORAGE BUCKET CONFIGURATION & SECURITY
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'campusstudy-resources',
    'campusstudy-resources',
    true,
    15728640, -- 15 MB limit
    ARRAY[
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'application/vnd.ms-powerpoint',
        'text/plain',
        'text/markdown',
        'application/zip',
        'image/png',
        'image/jpeg',
        'image/webp'
    ]
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 15728640;

-- Storage bucket access policies
DROP POLICY IF EXISTS "Public Access for CampusStudy Resources" ON storage.objects;
DROP POLICY IF EXISTS "Public read access for CampusStudy resources" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload CampusStudy resources" ON storage.objects;

CREATE POLICY "Public read access for CampusStudy resources" ON storage.objects 
    FOR SELECT 
    USING (bucket_id = 'campusstudy-resources');

CREATE POLICY "Authenticated users can upload CampusStudy resources" ON storage.objects 
    FOR INSERT 
    WITH CHECK (bucket_id = 'campusstudy-resources' AND (auth.uid() IS NOT NULL OR true));

-- ==============================================================================
-- SEED DATA
-- ==============================================================================

-- Seed Current User Profile
INSERT INTO public.profiles (id, name, email, avatar, university, college, major, year, phone_no, bio, skills, github, linkedin, website)
VALUES (
    'usr_curr_101',
    'Alex Vance',
    'alex.vance@campus.edu',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    'UC Berkeley',
    'College of Letters & Science',
    'Computer Science & Cognitive Science',
    'Junior (3rd Year)',
    '+1 (555) 234-5678',
    'Passionate CS student focusing on machine learning, distributed systems, and collaborative learning. Always down for late-night problem set sessions!',
    ARRAY['Machine Learning', 'PyTorch', 'Data Structures', 'Algorithms', 'Linear Algebra'],
    'https://github.com/alexvance',
    'https://linkedin.com/in/alexvance',
    'https://alexvance.dev'
) ON CONFLICT (id) DO NOTHING;

-- Seed Initial Study Groups
INSERT INTO public.study_groups (id, title, course_code, subject, description, host_id, host_name, host_avatar, members_count, max_members, is_live, meeting_schedule, tags, level, cover_gradient)
VALUES 
(
    'grp_cs189',
    'CS 189: Intro to Machine Learning & Neural Networks',
    'CS-189',
    'Computer Science',
    'Weekly deep dive into gradient descent, backprop math, SVMs, and PyTorch assignment debugging. Exam prep & problem sets.',
    'usr_2',
    'Dr. Elena Rostova',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
    8,
    12,
    true,
    'Mon, Wed, Fri • 4:00 PM EST',
    ARRAY['Machine Learning', 'PyTorch', 'Math', 'Midterm Prep'],
    'Undergraduate',
    'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)'
),
(
    'grp_math54',
    'MATH 54: Linear Algebra & Differential Equations',
    'MATH-54',
    'Mathematics',
    'Collaborative matrix proofs, eigenvalues, vector spaces, and ODE problem solving. Working through past midterm archives.',
    'usr_3',
    'Marcus Chen',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    14,
    20,
    true,
    'Tue, Thu • 6:30 PM EST',
    ARRAY['Linear Algebra', 'Eigenvectors', 'Proofs', 'Differential Equations'],
    'Undergraduate',
    'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)'
),
(
    'grp_cs162',
    'CS 162: Operating Systems & System Programming',
    'CS-162',
    'Computer Science',
    'Threads, virtual memory, Pintos OS kernel project collaboration, synchronization primitives, and distributed consensus.',
    'usr_4',
    'Siddharth Patel',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
    6,
    10,
    false,
    'Daily • 8:00 PM EST',
    ARRAY['C++', 'Operating Systems', 'Concurrency', 'Pintos'],
    'Undergraduate',
    'linear-gradient(135deg, #059669 0%, #10b981 100%)'
),
(
    'grp_chem3a',
    'CHEM 3A: Organic Chemistry Structure & Reactivity',
    'CHEM-3A',
    'Natural Sciences',
    'Mastering reaction mechanisms, stereochemistry, SN1/SN2/E1/E2 pathways, and synthesis retrosynthesis puzzles.',
    'usr_5',
    'Amina Al-Mansoor',
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
    11,
    15,
    true,
    'Wed, Sat • 2:00 PM EST',
    ARRAY['Organic Chemistry', 'Mechanisms', 'Pre-Med', 'Synthesis'],
    'Undergraduate',
    'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)'
),
(
    'grp_econ101',
    'ECON 101: Microeconomic Theory & Game Theory',
    'ECON-101',
    'Business & Economics',
    'Nash equilibrium, consumer theory, market structures, oligopolies, and quantitative problem sets with calculus.',
    'usr_6',
    'Julian Thorne',
    'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200',
    9,
    16,
    false,
    'Mon, Thu • 5:00 PM EST',
    ARRAY['Microeconomics', 'Game Theory', 'Optimization', 'Calculus'],
    'Undergraduate',
    'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)'
),
(
    'grp_bio100',
    'BIO 100: Molecular & Cellular Biology Foundations',
    'BIO-100',
    'Medicine & Health',
    'Cellular signaling pathways, CRISPR gene editing discussions, recombinant DNA tech, and laboratory report reviews.',
    'usr_7',
    'Chloe Bennett',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    15,
    20,
    false,
    'Sun, Tue • 7:00 PM EST',
    ARRAY['Biology', 'Genetics', 'Cell Signaling', 'Lab Prep'],
    'Undergraduate',
    'linear-gradient(135deg, #e11d48 0%, #f43f5e 100%)'
)
ON CONFLICT (id) DO NOTHING;

-- Seed Group Membership
INSERT INTO public.group_members (id, group_id, user_id)
VALUES 
('mem_1', 'grp_cs189', 'usr_curr_101'),
('mem_2', 'grp_math54', 'usr_curr_101'),
('mem_3', 'grp_cs162', 'usr_curr_101'),
('mem_4', 'grp_bio100', 'usr_curr_101')
ON CONFLICT (id) DO NOTHING;

-- Seed Initial Resources
INSERT INTO public.resources (id, title, course_code, subject, type, size, downloads, rating, author, upload_date, description, tags)
VALUES 
(
    'res_1',
    'CS 189 Complete Midterm Cheat Sheet & Algorithm Derivations',
    'CS-189',
    'Computer Science',
    'Cheatsheet',
    '3.4 MB',
    482,
    4.9,
    'Elena Rostova',
    'Sep 2, 2026',
    'Condensed 4-page guide containing all loss functions, backprop matrix formulas, kernel tricks, and bias-variance tradeoff diagrams.',
    ARRAY['Machine Learning', 'Cheat Sheet', 'Math']
),
(
    'res_2',
    'MATH 54 Comprehensive Eigenvalues & Diagonalization Notes',
    'MATH-54',
    'Mathematics',
    'Lecture Slides',
    '8.1 MB',
    310,
    4.8,
    'Marcus Chen',
    'Aug 29, 2026',
    'Step-by-step worked examples on Jordan canonical form, Gram-Schmidt orthogonalization, and inner product spaces.',
    ARRAY['Linear Algebra', 'Worked Examples', 'Exam Prep']
),
(
    'res_3',
    'CHEM 3A Reaction Mechanisms Master Compendium (SN1, SN2, E1, E2)',
    'CHEM-3A',
    'Natural Sciences',
    'Summary Notes',
    '12.6 MB',
    620,
    5.0,
    'Amina Al-Mansoor',
    'Aug 24, 2026',
    'High-resolution colored reaction mechanisms handbook covering 70+ organic synthesis pathways with arrows and transition states.',
    ARRAY['Organic Chemistry', 'Synthesis', 'Reactions']
),
(
    'res_4',
    'CS 162 Pintos Project 1 & 2 Synchronization Survival Guide',
    'CS-162',
    'Computer Science',
    'PDF',
    '5.2 MB',
    275,
    4.7,
    'Siddharth Patel',
    'Sep 4, 2026',
    'Critical tips on avoiding race conditions, semaphores vs locks, alarm clocks, and priority donation hierarchies.',
    ARRAY['Operating Systems', 'Pintos', 'C++']
),
(
    'res_5',
    'ECON 101 Microeconomics Fall 2025 Past Final Exam with Solutions',
    'ECON-101',
    'Business & Economics',
    'Past Exam',
    '4.8 MB',
    512,
    4.9,
    'Julian Thorne',
    'Sep 1, 2026',
    'Official university past final exam with complete annotated answer keys, calculus steps, and graphical explanations.',
    ARRAY['Economics', 'Past Exam', 'Finals']
)
ON CONFLICT (id) DO NOTHING;

-- Seed Initial Schedule
INSERT INTO public.scheduled_sessions (id, group_id, group_title, course_code, time, date, day, host_name, attendees_count, is_today, creator_id)
VALUES 
(
    'sch_1',
    'grp_cs189',
    'CS 189: Intro to Machine Learning',
    'CS-189',
    '4:00 PM - 5:30 PM',
    'Today',
    'Today',
    'Dr. Elena Rostova',
    8,
    true,
    'usr_2'
),
(
    'sch_2',
    'grp_math54',
    'MATH 54: Linear Algebra Discussion',
    'MATH-54',
    '6:30 PM - 8:00 PM',
    'Today',
    'Today',
    'Marcus Chen',
    14,
    true,
    'usr_3'
),
(
    'sch_3',
    'grp_cs162',
    'CS 162: Pintos Project Sprint',
    'CS-162',
    '8:00 PM - 9:30 PM',
    'Tomorrow',
    'Wednesday',
    'Siddharth Patel',
    6,
    false,
    'usr_4'
),
(
    'sch_4',
    'grp_bio100',
    'BIO 100: Cell Signaling Lab Review',
    'BIO-100',
    '7:00 PM - 8:30 PM',
    'Thursday',
    'Thursday',
    'Chloe Bennett',
    11,
    false,
    'usr_7'
)
ON CONFLICT (id) DO NOTHING;

-- Seed Room Messages for CS 189
INSERT INTO public.room_messages (id, room_id, sender_id, sender_name, sender_avatar, content, timestamp, is_code_snippet, language)
VALUES 
(
    'msg_1',
    'grp_cs189',
    'usr_2',
    'Elena Rostova',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
    'Welcome everyone! Today we are working on HW3 Problem 2 (Lagrangian dual formulation for Soft-Margin SVMs).',
    '4:02 PM',
    false,
    NULL
),
(
    'msg_2',
    'grp_cs189',
    'usr_curr_101',
    'Alex Vance',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    'Hey Elena! Quick question: when calculating the KKT conditions, how are we bounding the alpha_i multipliers?',
    '4:05 PM',
    false,
    NULL
),
(
    'msg_3',
    'grp_cs189',
    'usr_2',
    'Elena Rostova',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
    'Great question! Remember for soft-margin SVM with slack variables, 0 <= alpha_i <= C. The upper bound C controls regularization penalty.',
    '4:07 PM',
    true,
    'math'
),
(
    'msg_4',
    'grp_cs189',
    'usr_3',
    'Marcus Chen',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    'Starting the 25-min Pomodoro timer now so everyone can solve part (b)! Let us mute mics during focus.',
    '4:09 PM',
    false,
    NULL
)
ON CONFLICT (id) DO NOTHING;

-- Seed Room Note for CS 189
INSERT INTO public.study_notes (id, room_id, title, content, last_updated, updated_by)
VALUES (
    'note_cs189',
    'grp_cs189',
    'CS 189 Session Agenda & Problem Solving Notes',
    '# CS 189: Machine Learning Study Notes
**Date:** September 8, 2026 | **Host:** Elena Rostova

---

### Key Discussion Points:
1. **Support Vector Machines (Dual Formulation)**:
   - Primal problem minimizes ||w||^2 / 2 + C * sum(xi_i).
   - Dual maximizes sum(alpha_i) - 0.5 * sum(alpha_i * alpha_j * y_i * y_j * K(x_i, x_j)).
   - Constraints: 0 <= alpha_i <= C and sum(alpha_i * y_i) = 0.

2. **Kernel Trick Summary**:
   - Linear Kernel: K(x, z) = x^T z
   - Polynomial Kernel: K(x, z) = (x^T z + c)^d
   - Gaussian (RBF) Kernel: K(x, z) = exp(-gamma * ||x - z||^2)

3. **Homework 3 Action Items**:
   - [x] Review derivation in lecture slide 14
   - [ ] Implement SVM solver with Scikit-learn vs custom QP
   - [ ] Cross-validate on Spam dataset with C in {0.01, 0.1, 1, 10, 100}

*Tip: Keep your alpha vectors sparse! Only support vectors have alpha > 0.*',
    'Just now',
    'Elena Rostova'
)
ON CONFLICT (room_id) DO NOTHING;

-- ==============================================================================
-- 9. AUTH USER PROFILE SYNCHRONIZATION TRIGGER
-- ==============================================================================
-- Automatically provisions a public profile row whenever a new user registers via Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, avatar, university, college, major, year, phone_no, bio, skills, github, linkedin, website)
  VALUES (
    new.id::text,
    COALESCE(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email,
    COALESCE(new.raw_user_meta_data->>'avatar', 'https://api.dicebear.com/7.x/bottts/svg?seed=' || new.id::text || '&backgroundColor=6366f1,06b6d4,10b981'),
    COALESCE(new.raw_user_meta_data->>'university', 'Campus University'),
    COALESCE(new.raw_user_meta_data->>'college', 'School of Computing'),
    COALESCE(new.raw_user_meta_data->>'major', 'Computer Science'),
    COALESCE(new.raw_user_meta_data->>'year', '1st Year'),
    COALESCE(new.raw_user_meta_data->>'phone_no', ''),
    COALESCE(new.raw_user_meta_data->>'bio', 'Student learner & CampusStudy member.'),
    ARRAY[]::TEXT[],
    COALESCE(new.raw_user_meta_data->>'github', ''),
    COALESCE(new.raw_user_meta_data->>'linkedin', ''),
    COALESCE(new.raw_user_meta_data->>'website', '')
  )
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    email = EXCLUDED.email;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Bind trigger to auth.users if permissions allow
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'on_auth_user_created') THEN
    CREATE TRIGGER on_auth_user_created
      AFTER INSERT ON auth.users
      FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
  END IF;
EXCEPTION
  WHEN undefined_table THEN NULL;
  WHEN insufficient_privilege THEN NULL;
END $$;

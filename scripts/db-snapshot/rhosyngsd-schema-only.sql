--
-- PostgreSQL database dump
--

\restrict 8PPkDspUfrU0PTjknpfcA2J64AV1Fqu1qc1sKM7FryXdtGAzUcTXAVZ5T1JLOGi

-- Dumped from database version 16.13 (Ubuntu 16.13-0ubuntu0.24.04.1)
-- Dumped by pg_dump version 16.13 (Ubuntu 16.13-0ubuntu0.24.04.1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: payload; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA payload;


--
-- Name: pg_trgm; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA public;


--
-- Name: EXTENSION pg_trgm; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION pg_trgm IS 'text similarity measurement and index searching based on trigrams';


--
-- Name: enum__articles_v_version_category; Type: TYPE; Schema: payload; Owner: -
--

CREATE TYPE payload.enum__articles_v_version_category AS ENUM (
    'health',
    'standards',
    'dentition',
    'general'
);


--
-- Name: enum__articles_v_version_status; Type: TYPE; Schema: payload; Owner: -
--

CREATE TYPE payload.enum__articles_v_version_status AS ENUM (
    'draft',
    'published'
);


--
-- Name: enum__legal_pages_v_version_status; Type: TYPE; Schema: payload; Owner: -
--

CREATE TYPE payload.enum__legal_pages_v_version_status AS ENUM (
    'draft',
    'published'
);


--
-- Name: enum__legal_pages_v_version_type; Type: TYPE; Schema: payload; Owner: -
--

CREATE TYPE payload.enum__legal_pages_v_version_type AS ENUM (
    'terms',
    'privacy',
    'cookies',
    'other'
);


--
-- Name: enum__news_v_version_status; Type: TYPE; Schema: payload; Owner: -
--

CREATE TYPE payload.enum__news_v_version_status AS ENUM (
    'draft',
    'published'
);


--
-- Name: enum_about_pages_status; Type: TYPE; Schema: payload; Owner: -
--

CREATE TYPE payload.enum_about_pages_status AS ENUM (
    'draft',
    'published'
);


--
-- Name: enum_achievement_stats_icon; Type: TYPE; Schema: payload; Owner: -
--

CREATE TYPE payload.enum_achievement_stats_icon AS ENUM (
    'calendar',
    'rosette',
    'trophy',
    'medal',
    'certificate',
    'star',
    'shield-check'
);


--
-- Name: enum_articles_category; Type: TYPE; Schema: payload; Owner: -
--

CREATE TYPE payload.enum_articles_category AS ENUM (
    'health',
    'standards',
    'dentition',
    'general'
);


--
-- Name: enum_articles_status; Type: TYPE; Schema: payload; Owner: -
--

CREATE TYPE payload.enum_articles_status AS ENUM (
    'draft',
    'published'
);


--
-- Name: enum_dogs_sex; Type: TYPE; Schema: payload; Owner: -
--

CREATE TYPE payload.enum_dogs_sex AS ENUM (
    'M',
    'F'
);


--
-- Name: enum_encyclopedia_category; Type: TYPE; Schema: payload; Owner: -
--

CREATE TYPE payload.enum_encyclopedia_category AS ENUM (
    'german',
    'anatomy',
    'breeding',
    'show',
    'general'
);


--
-- Name: enum_for_sale_sex; Type: TYPE; Schema: payload; Owner: -
--

CREATE TYPE payload.enum_for_sale_sex AS ENUM (
    'male',
    'female'
);


--
-- Name: enum_for_sale_status; Type: TYPE; Schema: payload; Owner: -
--

CREATE TYPE payload.enum_for_sale_status AS ENUM (
    'draft',
    'available',
    'reserved',
    'sold'
);


--
-- Name: enum_legal_pages_status; Type: TYPE; Schema: payload; Owner: -
--

CREATE TYPE payload.enum_legal_pages_status AS ENUM (
    'draft',
    'published'
);


--
-- Name: enum_legal_pages_type; Type: TYPE; Schema: payload; Owner: -
--

CREATE TYPE payload.enum_legal_pages_type AS ENUM (
    'terms',
    'privacy',
    'cookies',
    'other'
);


--
-- Name: enum_news_status; Type: TYPE; Schema: payload; Owner: -
--

CREATE TYPE payload.enum_news_status AS ENUM (
    'draft',
    'published'
);


--
-- Name: enum_site_settings_social_links_platform; Type: TYPE; Schema: payload; Owner: -
--

CREATE TYPE payload.enum_site_settings_social_links_platform AS ENUM (
    'facebook',
    'instagram',
    'youtube',
    'twitter',
    'linkedin',
    'tiktok'
);


--
-- Name: enum_testimonials_type; Type: TYPE; Schema: payload; Owner: -
--

CREATE TYPE payload.enum_testimonials_type AS ENUM (
    'companion',
    'show',
    'breeder',
    'working'
);


--
-- Name: enum_users_role; Type: TYPE; Schema: payload; Owner: -
--

CREATE TYPE payload.enum_users_role AS ENUM (
    'admin',
    'editor',
    'viewer'
);


--
-- Name: normalize_dog_name(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.normalize_dog_name(input_name text) RETURNS text
    LANGUAGE plpgsql IMMUTABLE
    AS $$
BEGIN
    RETURN LOWER(
        REGEXP_REPLACE(
            REGEXP_REPLACE(
                REGEXP_REPLACE(
                    REGEXP_REPLACE(input_name, '\s+', ' ', 'g'),  -- normalize spaces
                    '\bvon der\b', 'vd', 'gi'),                   -- von der -> vd
                '\bvon\b', 'v', 'gi'),                            -- von -> v
            '\bvom\b', 'v', 'gi')                                 -- vom -> v
    );
END;
$$;


--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: _articles_v; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload._articles_v (
    id integer NOT NULL,
    parent_id integer,
    version_title character varying,
    version_slug character varying,
    version_category payload.enum__articles_v_version_category,
    version_excerpt character varying,
    version_content jsonb,
    version_featured_image_id integer,
    version_author_id integer,
    version_seo_title character varying,
    version_seo_description character varying,
    version_status payload.enum__articles_v_version_status DEFAULT 'draft'::payload.enum__articles_v_version_status,
    version_published_at timestamp(3) with time zone,
    version_updated_at timestamp(3) with time zone,
    version_created_at timestamp(3) with time zone,
    version__status payload.enum__articles_v_version_status DEFAULT 'draft'::payload.enum__articles_v_version_status,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    latest boolean
);


--
-- Name: _articles_v_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload._articles_v_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: _articles_v_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload._articles_v_id_seq OWNED BY payload._articles_v.id;


--
-- Name: _legal_pages_v; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload._legal_pages_v (
    id integer NOT NULL,
    parent_id integer,
    version_title character varying,
    version_slug character varying,
    version_type payload.enum__legal_pages_v_version_type,
    version_content jsonb,
    version_seo_title character varying,
    version_seo_description character varying,
    version_effective_date timestamp(3) with time zone,
    version_updated_at timestamp(3) with time zone,
    version_created_at timestamp(3) with time zone,
    version__status payload.enum__legal_pages_v_version_status DEFAULT 'draft'::payload.enum__legal_pages_v_version_status,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    latest boolean
);


--
-- Name: _legal_pages_v_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload._legal_pages_v_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: _legal_pages_v_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload._legal_pages_v_id_seq OWNED BY payload._legal_pages_v.id;


--
-- Name: _news_v; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload._news_v (
    id integer NOT NULL,
    parent_id integer,
    version_title character varying,
    version_slug character varying,
    version_excerpt character varying,
    version_content jsonb,
    version_featured_image_id integer,
    version_author_id integer,
    version_seo_title character varying,
    version_seo_description character varying,
    version_published_at timestamp(3) with time zone,
    version_status payload.enum__news_v_version_status DEFAULT 'draft'::payload.enum__news_v_version_status,
    version_updated_at timestamp(3) with time zone,
    version_created_at timestamp(3) with time zone,
    version__status payload.enum__news_v_version_status DEFAULT 'draft'::payload.enum__news_v_version_status,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    latest boolean
);


--
-- Name: _news_v_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload._news_v_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: _news_v_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload._news_v_id_seq OWNED BY payload._news_v.id;


--
-- Name: about_pages; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.about_pages (
    id integer NOT NULL,
    title character varying NOT NULL,
    slug character varying NOT NULL,
    content jsonb NOT NULL,
    author_id integer NOT NULL,
    seo_title character varying,
    seo_description character varying,
    "order" numeric DEFAULT 0 NOT NULL,
    status payload.enum_about_pages_status DEFAULT 'published'::payload.enum_about_pages_status NOT NULL,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: about_pages_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.about_pages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: about_pages_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.about_pages_id_seq OWNED BY payload.about_pages.id;


--
-- Name: achievement_stats; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.achievement_stats (
    id integer NOT NULL,
    icon payload.enum_achievement_stats_icon NOT NULL,
    number numeric NOT NULL,
    suffix character varying,
    label character varying NOT NULL,
    sort_order numeric DEFAULT 0 NOT NULL,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: achievement_stats_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.achievement_stats_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: achievement_stats_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.achievement_stats_id_seq OWNED BY payload.achievement_stats.id;


--
-- Name: articles; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.articles (
    id integer NOT NULL,
    title character varying,
    slug character varying,
    category payload.enum_articles_category,
    excerpt character varying,
    content jsonb,
    featured_image_id integer,
    author_id integer,
    seo_title character varying,
    seo_description character varying,
    status payload.enum_articles_status DEFAULT 'draft'::payload.enum_articles_status,
    published_at timestamp(3) with time zone,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    _status payload.enum_articles_status DEFAULT 'draft'::payload.enum_articles_status
);


--
-- Name: articles_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.articles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: articles_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.articles_id_seq OWNED BY payload.articles.id;


--
-- Name: dog_photos; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.dog_photos (
    id integer NOT NULL,
    dog_name character varying NOT NULL,
    dog_id numeric,
    display_order numeric DEFAULT 0,
    caption character varying,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    url character varying,
    thumbnail_u_r_l character varying,
    filename character varying,
    mime_type character varying,
    filesize numeric,
    width numeric,
    height numeric,
    focal_x numeric,
    focal_y numeric,
    sizes_thumbnail_url character varying,
    sizes_thumbnail_width numeric,
    sizes_thumbnail_height numeric,
    sizes_thumbnail_mime_type character varying,
    sizes_thumbnail_filesize numeric,
    sizes_thumbnail_filename character varying,
    sizes_carousel_url character varying,
    sizes_carousel_width numeric,
    sizes_carousel_height numeric,
    sizes_carousel_mime_type character varying,
    sizes_carousel_filesize numeric,
    sizes_carousel_filename character varying,
    sizes_fullsize_url character varying,
    sizes_fullsize_width numeric,
    sizes_fullsize_height numeric,
    sizes_fullsize_mime_type character varying,
    sizes_fullsize_filesize numeric,
    sizes_fullsize_filename character varying
);


--
-- Name: dog_photos_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.dog_photos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: dog_photos_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.dog_photos_id_seq OWNED BY payload.dog_photos.id;


--
-- Name: dogs; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.dogs (
    id integer NOT NULL,
    name character varying NOT NULL,
    sex payload.enum_dogs_sex,
    date_of_birth timestamp(3) with time zone,
    registration_number character varying,
    microchip_tattoo character varying,
    sire character varying,
    dam character varying,
    linebreeding character varying,
    hip_score character varying,
    elbow_score character varying,
    hneg character varying,
    certifications character varying,
    titles character varying,
    obedience character varying,
    grade character varying,
    classification character varying,
    show_results character varying,
    colour character varying,
    height character varying,
    eye_colour character varying,
    owner character varying,
    breeder character varying,
    imported character varying,
    survey_critique character varying,
    surveyor character varying,
    faults_virtues character varying,
    breeding_advice character varying,
    is_stud_dog boolean DEFAULT false,
    is_female boolean DEFAULT false,
    is_upcoming boolean DEFAULT false,
    activated boolean DEFAULT true,
    display_order numeric DEFAULT 100,
    legacy_id numeric,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: dogs_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.dogs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: dogs_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.dogs_id_seq OWNED BY payload.dogs.id;


--
-- Name: encyclopedia; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.encyclopedia (
    id integer NOT NULL,
    term character varying NOT NULL,
    definition jsonb NOT NULL,
    category payload.enum_encyclopedia_category NOT NULL,
    pronunciation character varying,
    active boolean DEFAULT true,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: encyclopedia_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.encyclopedia_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: encyclopedia_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.encyclopedia_id_seq OWNED BY payload.encyclopedia.id;


--
-- Name: encyclopedia_rels; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.encyclopedia_rels (
    id integer NOT NULL,
    "order" integer,
    parent_id integer NOT NULL,
    path character varying NOT NULL,
    encyclopedia_id integer
);


--
-- Name: encyclopedia_rels_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.encyclopedia_rels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: encyclopedia_rels_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.encyclopedia_rels_id_seq OWNED BY payload.encyclopedia_rels.id;


--
-- Name: faq_categories; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.faq_categories (
    id integer NOT NULL,
    name character varying NOT NULL,
    slug character varying NOT NULL,
    description character varying,
    "order" numeric DEFAULT 0 NOT NULL,
    active boolean DEFAULT true,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: faq_categories_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.faq_categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: faq_categories_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.faq_categories_id_seq OWNED BY payload.faq_categories.id;


--
-- Name: faq_entries; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.faq_entries (
    id integer NOT NULL,
    question character varying NOT NULL,
    answer jsonb NOT NULL,
    category_id integer NOT NULL,
    "order" numeric DEFAULT 0 NOT NULL,
    active boolean DEFAULT true,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: faq_entries_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.faq_entries_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: faq_entries_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.faq_entries_id_seq OWNED BY payload.faq_entries.id;


--
-- Name: for_sale; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.for_sale (
    id integer NOT NULL,
    title character varying NOT NULL,
    slug character varying NOT NULL,
    description jsonb NOT NULL,
    price numeric,
    sire_link character varying,
    dam_link character varying,
    date_of_birth timestamp(3) with time zone,
    sex payload.enum_for_sale_sex,
    seo_title character varying,
    seo_description character varying,
    status payload.enum_for_sale_status DEFAULT 'draft'::payload.enum_for_sale_status NOT NULL,
    published_at timestamp(3) with time zone,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: for_sale_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.for_sale_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: for_sale_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.for_sale_id_seq OWNED BY payload.for_sale.id;


--
-- Name: for_sale_rels; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.for_sale_rels (
    id integer NOT NULL,
    "order" integer,
    parent_id integer NOT NULL,
    path character varying NOT NULL,
    media_id integer
);


--
-- Name: for_sale_rels_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.for_sale_rels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: for_sale_rels_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.for_sale_rels_id_seq OWNED BY payload.for_sale_rels.id;


--
-- Name: heritage_timeline; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.heritage_timeline (
    id integer NOT NULL,
    year character varying NOT NULL,
    title character varying NOT NULL,
    description character varying,
    sort_order numeric DEFAULT 0 NOT NULL,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: heritage_timeline_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.heritage_timeline_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: heritage_timeline_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.heritage_timeline_id_seq OWNED BY payload.heritage_timeline.id;


--
-- Name: legal_pages; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.legal_pages (
    id integer NOT NULL,
    title character varying,
    slug character varying,
    type payload.enum_legal_pages_type,
    content jsonb,
    seo_title character varying,
    seo_description character varying,
    effective_date timestamp(3) with time zone,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    _status payload.enum_legal_pages_status DEFAULT 'draft'::payload.enum_legal_pages_status
);


--
-- Name: legal_pages_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.legal_pages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: legal_pages_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.legal_pages_id_seq OWNED BY payload.legal_pages.id;


--
-- Name: media; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.media (
    id integer NOT NULL,
    alt character varying NOT NULL,
    caption character varying,
    watermarked boolean DEFAULT true,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    url character varying,
    thumbnail_u_r_l character varying,
    filename character varying,
    mime_type character varying,
    filesize numeric,
    width numeric,
    height numeric,
    focal_x numeric,
    focal_y numeric,
    sizes_thumbnail_url character varying,
    sizes_thumbnail_width numeric,
    sizes_thumbnail_height numeric,
    sizes_thumbnail_mime_type character varying,
    sizes_thumbnail_filesize numeric,
    sizes_thumbnail_filename character varying,
    sizes_card_url character varying,
    sizes_card_width numeric,
    sizes_card_height numeric,
    sizes_card_mime_type character varying,
    sizes_card_filesize numeric,
    sizes_card_filename character varying,
    sizes_feature_url character varying,
    sizes_feature_width numeric,
    sizes_feature_height numeric,
    sizes_feature_mime_type character varying,
    sizes_feature_filesize numeric,
    sizes_feature_filename character varying
);


--
-- Name: media_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.media_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: media_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.media_id_seq OWNED BY payload.media.id;


--
-- Name: news; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.news (
    id integer NOT NULL,
    title character varying,
    slug character varying,
    excerpt character varying,
    content jsonb,
    featured_image_id integer,
    author_id integer,
    seo_title character varying,
    seo_description character varying,
    published_at timestamp(3) with time zone,
    status payload.enum_news_status DEFAULT 'draft'::payload.enum_news_status,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    _status payload.enum_news_status DEFAULT 'draft'::payload.enum_news_status
);


--
-- Name: news_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.news_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: news_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.news_id_seq OWNED BY payload.news.id;


--
-- Name: payload_kv; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.payload_kv (
    id integer NOT NULL,
    key character varying NOT NULL,
    data jsonb NOT NULL
);


--
-- Name: payload_kv_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.payload_kv_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payload_kv_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.payload_kv_id_seq OWNED BY payload.payload_kv.id;


--
-- Name: payload_locked_documents; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.payload_locked_documents (
    id integer NOT NULL,
    global_slug character varying,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: payload_locked_documents_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.payload_locked_documents_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payload_locked_documents_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.payload_locked_documents_id_seq OWNED BY payload.payload_locked_documents.id;


--
-- Name: payload_locked_documents_rels; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.payload_locked_documents_rels (
    id integer NOT NULL,
    "order" integer,
    parent_id integer NOT NULL,
    path character varying NOT NULL,
    users_id integer,
    media_id integer,
    articles_id integer,
    about_pages_id integer,
    news_id integer,
    faq_categories_id integer,
    faq_entries_id integer,
    encyclopedia_id integer,
    for_sale_id integer,
    legal_pages_id integer,
    dog_photos_id integer,
    heritage_timeline_id integer,
    achievement_stats_id integer,
    testimonials_id integer,
    dogs_id integer
);


--
-- Name: payload_locked_documents_rels_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.payload_locked_documents_rels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payload_locked_documents_rels_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.payload_locked_documents_rels_id_seq OWNED BY payload.payload_locked_documents_rels.id;


--
-- Name: payload_migrations; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.payload_migrations (
    id integer NOT NULL,
    name character varying,
    batch numeric,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: payload_migrations_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.payload_migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payload_migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.payload_migrations_id_seq OWNED BY payload.payload_migrations.id;


--
-- Name: payload_preferences; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.payload_preferences (
    id integer NOT NULL,
    key character varying,
    value jsonb,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: payload_preferences_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.payload_preferences_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payload_preferences_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.payload_preferences_id_seq OWNED BY payload.payload_preferences.id;


--
-- Name: payload_preferences_rels; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.payload_preferences_rels (
    id integer NOT NULL,
    "order" integer,
    parent_id integer NOT NULL,
    path character varying NOT NULL,
    users_id integer
);


--
-- Name: payload_preferences_rels_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.payload_preferences_rels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payload_preferences_rels_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.payload_preferences_rels_id_seq OWNED BY payload.payload_preferences_rels.id;


--
-- Name: site_settings; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.site_settings (
    id integer NOT NULL,
    contact_phone character varying DEFAULT '0419 212 749'::character varying NOT NULL,
    contact_email character varying DEFAULT 'stephen@rhosyngsd.com'::character varying NOT NULL,
    contact_address character varying DEFAULT 'Willunga, South Australia 5172'::character varying NOT NULL,
    contact_note character varying DEFAULT 'No text messages please. Phone calls preferred.'::character varying,
    business_puppy_price_range character varying DEFAULT '$3,000 - $3,500'::character varying,
    business_founded_year numeric DEFAULT 1973 NOT NULL,
    business_total_years_excellence numeric DEFAULT 50 NOT NULL,
    business_founder_names character varying DEFAULT 'Stephen & Christine Collins'::character varying,
    seo_meta_description character varying DEFAULT 'Rhosyn German Shepherds - Over 50 years of breeding excellence in South Australia. Health-tested, family-focused German Shepherd puppies.'::character varying,
    seo_meta_keywords character varying DEFAULT 'German Shepherd, puppies, South Australia, breeder, Rhosyn'::character varying,
    updated_at timestamp(3) with time zone,
    created_at timestamp(3) with time zone
);


--
-- Name: site_settings_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.site_settings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: site_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.site_settings_id_seq OWNED BY payload.site_settings.id;


--
-- Name: site_settings_social_links; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.site_settings_social_links (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    platform payload.enum_site_settings_social_links_platform NOT NULL,
    url character varying NOT NULL
);


--
-- Name: testimonials; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.testimonials (
    id integer NOT NULL,
    quote character varying NOT NULL,
    author_name character varying NOT NULL,
    location character varying,
    type payload.enum_testimonials_type DEFAULT 'companion'::payload.enum_testimonials_type NOT NULL,
    avatar_id integer,
    featured boolean DEFAULT false,
    sort_order numeric DEFAULT 0 NOT NULL,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: testimonials_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.testimonials_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: testimonials_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.testimonials_id_seq OWNED BY payload.testimonials.id;


--
-- Name: users; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.users (
    id integer NOT NULL,
    name character varying NOT NULL,
    role payload.enum_users_role DEFAULT 'editor'::payload.enum_users_role NOT NULL,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    email character varying NOT NULL,
    reset_password_token character varying,
    reset_password_expiration timestamp(3) with time zone,
    salt character varying,
    hash character varying,
    login_attempts numeric DEFAULT 0,
    lock_until timestamp(3) with time zone
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: payload; Owner: -
--

CREATE SEQUENCE payload.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: payload; Owner: -
--

ALTER SEQUENCE payload.users_id_seq OWNED BY payload.users.id;


--
-- Name: users_sessions; Type: TABLE; Schema: payload; Owner: -
--

CREATE TABLE payload.users_sessions (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    created_at timestamp(3) with time zone,
    expires_at timestamp(3) with time zone NOT NULL
);


--
-- Name: dogs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.dogs (
    id integer NOT NULL,
    name character varying(200) NOT NULL,
    sex character(1),
    date_of_birth date,
    registration_number character varying(50),
    sire character varying(200),
    dam character varying(200),
    titles character varying(100),
    obedience character varying(50),
    grade character varying(50),
    classification character varying(50),
    certifications character varying(100),
    hip_score character varying(50),
    elbow_score character varying(50),
    hneg character varying(50),
    colour text,
    height text,
    eye_colour text,
    owner text,
    breeder text,
    imported text,
    microchip_tattoo text,
    survey_critique text,
    surveyor text,
    faults_virtues text,
    breeding_advice text,
    linebreeding text,
    show_results text,
    is_stud_dog boolean DEFAULT false NOT NULL,
    is_female boolean DEFAULT false NOT NULL,
    is_upcoming boolean DEFAULT false NOT NULL,
    display_order integer DEFAULT 100 NOT NULL,
    activated boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT dogs_sex_check CHECK ((sex = ANY (ARRAY['M'::bpchar, 'F'::bpchar])))
);


--
-- Name: active_dogs; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.active_dogs AS
 SELECT id AS dog_id,
    name,
    sire,
    dam,
    sex,
    date_of_birth AS dob,
    registration_number,
    titles,
    obedience,
    grade,
    classification,
    hip_score,
    elbow_score,
    hneg,
    colour,
    owner,
    breeder,
    is_stud_dog,
    is_female,
    is_upcoming,
    display_order,
    created_at,
    updated_at
   FROM public.dogs
  WHERE (activated = true);


--
-- Name: breeding_females; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.breeding_females AS
 SELECT id AS dog_id,
    name,
    sire,
    dam,
    sex,
    date_of_birth AS dob,
    registration_number,
    titles,
    obedience,
    grade,
    classification,
    hip_score,
    elbow_score,
    hneg,
    colour,
    height,
    eye_colour,
    owner,
    breeder,
    breeding_advice,
    show_results,
    display_order
   FROM public.dogs
  WHERE ((activated = true) AND (is_female = true))
  ORDER BY display_order, name;


--
-- Name: dogs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.dogs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: dogs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.dogs_id_seq OWNED BY public.dogs.id;


--
-- Name: email_verifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.email_verifications (
    id integer NOT NULL,
    email character varying(255) NOT NULL,
    code character(6) NOT NULL,
    verified boolean DEFAULT false NOT NULL,
    contact_name character varying(255) NOT NULL,
    contact_phone character varying(50),
    contact_message text NOT NULL,
    ip_address inet NOT NULL,
    attempts integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    verified_at timestamp with time zone
);


--
-- Name: email_verifications_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.email_verifications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: email_verifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.email_verifications_id_seq OWNED BY public.email_verifications.id;


--
-- Name: excellent_dogs; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.excellent_dogs AS
 SELECT id AS dog_id,
    name,
    sire,
    dam,
    sex,
    date_of_birth AS dob,
    registration_number,
    titles,
    obedience,
    grade,
    classification,
    hip_score,
    elbow_score,
    hneg,
    colour,
    owner,
    breeder,
    show_results,
    survey_critique,
    surveyor,
    display_order
   FROM public.dogs
  WHERE ((activated = true) AND ((grade)::text = 'Ex'::text) AND ((name)::text ~~ 'Rhosyn%'::text))
  ORDER BY name;


--
-- Name: newsletter_subscribers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.newsletter_subscribers (
    id integer NOT NULL,
    email character varying(255) NOT NULL,
    name character varying(255),
    confirmation_token character varying(64),
    confirmation_expires timestamp with time zone,
    confirmed_at timestamp with time zone,
    subscribed_at timestamp with time zone DEFAULT now() NOT NULL,
    unsubscribed_at timestamp with time zone,
    is_active boolean DEFAULT false NOT NULL,
    ip_address inet,
    user_agent text
);


--
-- Name: newsletter_subscribers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.newsletter_subscribers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: newsletter_subscribers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.newsletter_subscribers_id_seq OWNED BY public.newsletter_subscribers.id;


--
-- Name: slideshow_photos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.slideshow_photos (
    id integer NOT NULL,
    slideshow_id integer NOT NULL,
    payload_media_id integer NOT NULL,
    display_order integer DEFAULT 0 NOT NULL,
    caption text
);


--
-- Name: slideshow_photos_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.slideshow_photos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: slideshow_photos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.slideshow_photos_id_seq OWNED BY public.slideshow_photos.id;


--
-- Name: slideshows; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.slideshows (
    id integer NOT NULL,
    name character varying(250) NOT NULL,
    description text,
    is_frontpage boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: slideshows_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.slideshows_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: slideshows_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.slideshows_id_seq OWNED BY public.slideshows.id;


--
-- Name: stud_dogs; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.stud_dogs AS
 SELECT id AS dog_id,
    name,
    sire,
    dam,
    sex,
    date_of_birth AS dob,
    registration_number,
    titles,
    obedience,
    grade,
    classification,
    hip_score,
    elbow_score,
    hneg,
    colour,
    height,
    eye_colour,
    owner,
    breeder,
    breeding_advice,
    show_results,
    display_order
   FROM public.dogs
  WHERE ((activated = true) AND (is_stud_dog = true))
  ORDER BY display_order, name;


--
-- Name: upcoming_dogs; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.upcoming_dogs AS
 SELECT id AS dog_id,
    name,
    sire,
    dam,
    sex,
    date_of_birth AS dob,
    registration_number,
    titles,
    grade,
    colour,
    owner,
    breeder,
    breeding_advice,
    display_order
   FROM public.dogs
  WHERE ((activated = true) AND (is_upcoming = true))
  ORDER BY display_order, date_of_birth DESC NULLS LAST, name;


--
-- Name: _articles_v id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload._articles_v ALTER COLUMN id SET DEFAULT nextval('payload._articles_v_id_seq'::regclass);


--
-- Name: _legal_pages_v id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload._legal_pages_v ALTER COLUMN id SET DEFAULT nextval('payload._legal_pages_v_id_seq'::regclass);


--
-- Name: _news_v id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload._news_v ALTER COLUMN id SET DEFAULT nextval('payload._news_v_id_seq'::regclass);


--
-- Name: about_pages id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.about_pages ALTER COLUMN id SET DEFAULT nextval('payload.about_pages_id_seq'::regclass);


--
-- Name: achievement_stats id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.achievement_stats ALTER COLUMN id SET DEFAULT nextval('payload.achievement_stats_id_seq'::regclass);


--
-- Name: articles id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.articles ALTER COLUMN id SET DEFAULT nextval('payload.articles_id_seq'::regclass);


--
-- Name: dog_photos id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.dog_photos ALTER COLUMN id SET DEFAULT nextval('payload.dog_photos_id_seq'::regclass);


--
-- Name: dogs id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.dogs ALTER COLUMN id SET DEFAULT nextval('payload.dogs_id_seq'::regclass);


--
-- Name: encyclopedia id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.encyclopedia ALTER COLUMN id SET DEFAULT nextval('payload.encyclopedia_id_seq'::regclass);


--
-- Name: encyclopedia_rels id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.encyclopedia_rels ALTER COLUMN id SET DEFAULT nextval('payload.encyclopedia_rels_id_seq'::regclass);


--
-- Name: faq_categories id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.faq_categories ALTER COLUMN id SET DEFAULT nextval('payload.faq_categories_id_seq'::regclass);


--
-- Name: faq_entries id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.faq_entries ALTER COLUMN id SET DEFAULT nextval('payload.faq_entries_id_seq'::regclass);


--
-- Name: for_sale id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.for_sale ALTER COLUMN id SET DEFAULT nextval('payload.for_sale_id_seq'::regclass);


--
-- Name: for_sale_rels id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.for_sale_rels ALTER COLUMN id SET DEFAULT nextval('payload.for_sale_rels_id_seq'::regclass);


--
-- Name: heritage_timeline id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.heritage_timeline ALTER COLUMN id SET DEFAULT nextval('payload.heritage_timeline_id_seq'::regclass);


--
-- Name: legal_pages id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.legal_pages ALTER COLUMN id SET DEFAULT nextval('payload.legal_pages_id_seq'::regclass);


--
-- Name: media id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.media ALTER COLUMN id SET DEFAULT nextval('payload.media_id_seq'::regclass);


--
-- Name: news id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.news ALTER COLUMN id SET DEFAULT nextval('payload.news_id_seq'::regclass);


--
-- Name: payload_kv id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_kv ALTER COLUMN id SET DEFAULT nextval('payload.payload_kv_id_seq'::regclass);


--
-- Name: payload_locked_documents id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_locked_documents ALTER COLUMN id SET DEFAULT nextval('payload.payload_locked_documents_id_seq'::regclass);


--
-- Name: payload_locked_documents_rels id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_locked_documents_rels ALTER COLUMN id SET DEFAULT nextval('payload.payload_locked_documents_rels_id_seq'::regclass);


--
-- Name: payload_migrations id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_migrations ALTER COLUMN id SET DEFAULT nextval('payload.payload_migrations_id_seq'::regclass);


--
-- Name: payload_preferences id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_preferences ALTER COLUMN id SET DEFAULT nextval('payload.payload_preferences_id_seq'::regclass);


--
-- Name: payload_preferences_rels id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_preferences_rels ALTER COLUMN id SET DEFAULT nextval('payload.payload_preferences_rels_id_seq'::regclass);


--
-- Name: site_settings id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.site_settings ALTER COLUMN id SET DEFAULT nextval('payload.site_settings_id_seq'::regclass);


--
-- Name: testimonials id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.testimonials ALTER COLUMN id SET DEFAULT nextval('payload.testimonials_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.users ALTER COLUMN id SET DEFAULT nextval('payload.users_id_seq'::regclass);


--
-- Name: dogs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dogs ALTER COLUMN id SET DEFAULT nextval('public.dogs_id_seq'::regclass);


--
-- Name: email_verifications id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.email_verifications ALTER COLUMN id SET DEFAULT nextval('public.email_verifications_id_seq'::regclass);


--
-- Name: newsletter_subscribers id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.newsletter_subscribers ALTER COLUMN id SET DEFAULT nextval('public.newsletter_subscribers_id_seq'::regclass);


--
-- Name: slideshow_photos id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.slideshow_photos ALTER COLUMN id SET DEFAULT nextval('public.slideshow_photos_id_seq'::regclass);


--
-- Name: slideshows id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.slideshows ALTER COLUMN id SET DEFAULT nextval('public.slideshows_id_seq'::regclass);


--
-- Name: _articles_v _articles_v_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload._articles_v
    ADD CONSTRAINT _articles_v_pkey PRIMARY KEY (id);


--
-- Name: _legal_pages_v _legal_pages_v_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload._legal_pages_v
    ADD CONSTRAINT _legal_pages_v_pkey PRIMARY KEY (id);


--
-- Name: _news_v _news_v_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload._news_v
    ADD CONSTRAINT _news_v_pkey PRIMARY KEY (id);


--
-- Name: about_pages about_pages_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.about_pages
    ADD CONSTRAINT about_pages_pkey PRIMARY KEY (id);


--
-- Name: achievement_stats achievement_stats_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.achievement_stats
    ADD CONSTRAINT achievement_stats_pkey PRIMARY KEY (id);


--
-- Name: articles articles_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.articles
    ADD CONSTRAINT articles_pkey PRIMARY KEY (id);


--
-- Name: dog_photos dog_photos_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.dog_photos
    ADD CONSTRAINT dog_photos_pkey PRIMARY KEY (id);


--
-- Name: dogs dogs_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.dogs
    ADD CONSTRAINT dogs_pkey PRIMARY KEY (id);


--
-- Name: encyclopedia encyclopedia_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.encyclopedia
    ADD CONSTRAINT encyclopedia_pkey PRIMARY KEY (id);


--
-- Name: encyclopedia_rels encyclopedia_rels_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.encyclopedia_rels
    ADD CONSTRAINT encyclopedia_rels_pkey PRIMARY KEY (id);


--
-- Name: faq_categories faq_categories_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.faq_categories
    ADD CONSTRAINT faq_categories_pkey PRIMARY KEY (id);


--
-- Name: faq_entries faq_entries_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.faq_entries
    ADD CONSTRAINT faq_entries_pkey PRIMARY KEY (id);


--
-- Name: for_sale for_sale_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.for_sale
    ADD CONSTRAINT for_sale_pkey PRIMARY KEY (id);


--
-- Name: for_sale_rels for_sale_rels_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.for_sale_rels
    ADD CONSTRAINT for_sale_rels_pkey PRIMARY KEY (id);


--
-- Name: heritage_timeline heritage_timeline_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.heritage_timeline
    ADD CONSTRAINT heritage_timeline_pkey PRIMARY KEY (id);


--
-- Name: legal_pages legal_pages_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.legal_pages
    ADD CONSTRAINT legal_pages_pkey PRIMARY KEY (id);


--
-- Name: media media_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.media
    ADD CONSTRAINT media_pkey PRIMARY KEY (id);


--
-- Name: news news_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.news
    ADD CONSTRAINT news_pkey PRIMARY KEY (id);


--
-- Name: payload_kv payload_kv_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_kv
    ADD CONSTRAINT payload_kv_pkey PRIMARY KEY (id);


--
-- Name: payload_locked_documents payload_locked_documents_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_locked_documents
    ADD CONSTRAINT payload_locked_documents_pkey PRIMARY KEY (id);


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_pkey PRIMARY KEY (id);


--
-- Name: payload_migrations payload_migrations_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_migrations
    ADD CONSTRAINT payload_migrations_pkey PRIMARY KEY (id);


--
-- Name: payload_preferences payload_preferences_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_preferences
    ADD CONSTRAINT payload_preferences_pkey PRIMARY KEY (id);


--
-- Name: payload_preferences_rels payload_preferences_rels_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_preferences_rels
    ADD CONSTRAINT payload_preferences_rels_pkey PRIMARY KEY (id);


--
-- Name: site_settings site_settings_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.site_settings
    ADD CONSTRAINT site_settings_pkey PRIMARY KEY (id);


--
-- Name: site_settings_social_links site_settings_social_links_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.site_settings_social_links
    ADD CONSTRAINT site_settings_social_links_pkey PRIMARY KEY (id);


--
-- Name: testimonials testimonials_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.testimonials
    ADD CONSTRAINT testimonials_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users_sessions users_sessions_pkey; Type: CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.users_sessions
    ADD CONSTRAINT users_sessions_pkey PRIMARY KEY (id);


--
-- Name: dogs dogs_name_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dogs
    ADD CONSTRAINT dogs_name_unique UNIQUE (name);


--
-- Name: dogs dogs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dogs
    ADD CONSTRAINT dogs_pkey PRIMARY KEY (id);


--
-- Name: email_verifications email_verifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.email_verifications
    ADD CONSTRAINT email_verifications_pkey PRIMARY KEY (id);


--
-- Name: newsletter_subscribers newsletter_subscribers_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.newsletter_subscribers
    ADD CONSTRAINT newsletter_subscribers_email_key UNIQUE (email);


--
-- Name: newsletter_subscribers newsletter_subscribers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.newsletter_subscribers
    ADD CONSTRAINT newsletter_subscribers_pkey PRIMARY KEY (id);


--
-- Name: slideshow_photos slideshow_photos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.slideshow_photos
    ADD CONSTRAINT slideshow_photos_pkey PRIMARY KEY (id);


--
-- Name: slideshows slideshows_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.slideshows
    ADD CONSTRAINT slideshows_pkey PRIMARY KEY (id);


--
-- Name: _articles_v_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _articles_v_created_at_idx ON payload._articles_v USING btree (created_at);


--
-- Name: _articles_v_latest_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _articles_v_latest_idx ON payload._articles_v USING btree (latest);


--
-- Name: _articles_v_parent_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _articles_v_parent_idx ON payload._articles_v USING btree (parent_id);


--
-- Name: _articles_v_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _articles_v_updated_at_idx ON payload._articles_v USING btree (updated_at);


--
-- Name: _articles_v_version_version__status_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _articles_v_version_version__status_idx ON payload._articles_v USING btree (version__status);


--
-- Name: _articles_v_version_version_author_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _articles_v_version_version_author_idx ON payload._articles_v USING btree (version_author_id);


--
-- Name: _articles_v_version_version_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _articles_v_version_version_created_at_idx ON payload._articles_v USING btree (version_created_at);


--
-- Name: _articles_v_version_version_featured_image_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _articles_v_version_version_featured_image_idx ON payload._articles_v USING btree (version_featured_image_id);


--
-- Name: _articles_v_version_version_slug_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _articles_v_version_version_slug_idx ON payload._articles_v USING btree (version_slug);


--
-- Name: _articles_v_version_version_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _articles_v_version_version_updated_at_idx ON payload._articles_v USING btree (version_updated_at);


--
-- Name: _legal_pages_v_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _legal_pages_v_created_at_idx ON payload._legal_pages_v USING btree (created_at);


--
-- Name: _legal_pages_v_latest_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _legal_pages_v_latest_idx ON payload._legal_pages_v USING btree (latest);


--
-- Name: _legal_pages_v_parent_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _legal_pages_v_parent_idx ON payload._legal_pages_v USING btree (parent_id);


--
-- Name: _legal_pages_v_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _legal_pages_v_updated_at_idx ON payload._legal_pages_v USING btree (updated_at);


--
-- Name: _legal_pages_v_version_version__status_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _legal_pages_v_version_version__status_idx ON payload._legal_pages_v USING btree (version__status);


--
-- Name: _legal_pages_v_version_version_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _legal_pages_v_version_version_created_at_idx ON payload._legal_pages_v USING btree (version_created_at);


--
-- Name: _legal_pages_v_version_version_slug_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _legal_pages_v_version_version_slug_idx ON payload._legal_pages_v USING btree (version_slug);


--
-- Name: _legal_pages_v_version_version_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _legal_pages_v_version_version_updated_at_idx ON payload._legal_pages_v USING btree (version_updated_at);


--
-- Name: _news_v_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _news_v_created_at_idx ON payload._news_v USING btree (created_at);


--
-- Name: _news_v_latest_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _news_v_latest_idx ON payload._news_v USING btree (latest);


--
-- Name: _news_v_parent_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _news_v_parent_idx ON payload._news_v USING btree (parent_id);


--
-- Name: _news_v_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _news_v_updated_at_idx ON payload._news_v USING btree (updated_at);


--
-- Name: _news_v_version_version__status_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _news_v_version_version__status_idx ON payload._news_v USING btree (version__status);


--
-- Name: _news_v_version_version_author_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _news_v_version_version_author_idx ON payload._news_v USING btree (version_author_id);


--
-- Name: _news_v_version_version_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _news_v_version_version_created_at_idx ON payload._news_v USING btree (version_created_at);


--
-- Name: _news_v_version_version_featured_image_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _news_v_version_version_featured_image_idx ON payload._news_v USING btree (version_featured_image_id);


--
-- Name: _news_v_version_version_slug_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _news_v_version_version_slug_idx ON payload._news_v USING btree (version_slug);


--
-- Name: _news_v_version_version_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX _news_v_version_version_updated_at_idx ON payload._news_v USING btree (version_updated_at);


--
-- Name: about_pages_author_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX about_pages_author_idx ON payload.about_pages USING btree (author_id);


--
-- Name: about_pages_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX about_pages_created_at_idx ON payload.about_pages USING btree (created_at);


--
-- Name: about_pages_slug_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE UNIQUE INDEX about_pages_slug_idx ON payload.about_pages USING btree (slug);


--
-- Name: about_pages_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX about_pages_updated_at_idx ON payload.about_pages USING btree (updated_at);


--
-- Name: achievement_stats_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX achievement_stats_created_at_idx ON payload.achievement_stats USING btree (created_at);


--
-- Name: achievement_stats_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX achievement_stats_updated_at_idx ON payload.achievement_stats USING btree (updated_at);


--
-- Name: articles__status_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX articles__status_idx ON payload.articles USING btree (_status);


--
-- Name: articles_author_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX articles_author_idx ON payload.articles USING btree (author_id);


--
-- Name: articles_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX articles_created_at_idx ON payload.articles USING btree (created_at);


--
-- Name: articles_featured_image_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX articles_featured_image_idx ON payload.articles USING btree (featured_image_id);


--
-- Name: articles_slug_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE UNIQUE INDEX articles_slug_idx ON payload.articles USING btree (slug);


--
-- Name: articles_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX articles_updated_at_idx ON payload.articles USING btree (updated_at);


--
-- Name: dog_photos_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX dog_photos_created_at_idx ON payload.dog_photos USING btree (created_at);


--
-- Name: dog_photos_filename_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE UNIQUE INDEX dog_photos_filename_idx ON payload.dog_photos USING btree (filename);


--
-- Name: dog_photos_sizes_carousel_sizes_carousel_filename_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX dog_photos_sizes_carousel_sizes_carousel_filename_idx ON payload.dog_photos USING btree (sizes_carousel_filename);


--
-- Name: dog_photos_sizes_fullsize_sizes_fullsize_filename_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX dog_photos_sizes_fullsize_sizes_fullsize_filename_idx ON payload.dog_photos USING btree (sizes_fullsize_filename);


--
-- Name: dog_photos_sizes_thumbnail_sizes_thumbnail_filename_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX dog_photos_sizes_thumbnail_sizes_thumbnail_filename_idx ON payload.dog_photos USING btree (sizes_thumbnail_filename);


--
-- Name: dog_photos_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX dog_photos_updated_at_idx ON payload.dog_photos USING btree (updated_at);


--
-- Name: dogs_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX dogs_created_at_idx ON payload.dogs USING btree (created_at);


--
-- Name: dogs_name_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE UNIQUE INDEX dogs_name_idx ON payload.dogs USING btree (name);


--
-- Name: dogs_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX dogs_updated_at_idx ON payload.dogs USING btree (updated_at);


--
-- Name: encyclopedia_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX encyclopedia_created_at_idx ON payload.encyclopedia USING btree (created_at);


--
-- Name: encyclopedia_rels_encyclopedia_id_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX encyclopedia_rels_encyclopedia_id_idx ON payload.encyclopedia_rels USING btree (encyclopedia_id);


--
-- Name: encyclopedia_rels_order_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX encyclopedia_rels_order_idx ON payload.encyclopedia_rels USING btree ("order");


--
-- Name: encyclopedia_rels_parent_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX encyclopedia_rels_parent_idx ON payload.encyclopedia_rels USING btree (parent_id);


--
-- Name: encyclopedia_rels_path_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX encyclopedia_rels_path_idx ON payload.encyclopedia_rels USING btree (path);


--
-- Name: encyclopedia_term_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE UNIQUE INDEX encyclopedia_term_idx ON payload.encyclopedia USING btree (term);


--
-- Name: encyclopedia_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX encyclopedia_updated_at_idx ON payload.encyclopedia USING btree (updated_at);


--
-- Name: faq_categories_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX faq_categories_created_at_idx ON payload.faq_categories USING btree (created_at);


--
-- Name: faq_categories_slug_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE UNIQUE INDEX faq_categories_slug_idx ON payload.faq_categories USING btree (slug);


--
-- Name: faq_categories_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX faq_categories_updated_at_idx ON payload.faq_categories USING btree (updated_at);


--
-- Name: faq_entries_category_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX faq_entries_category_idx ON payload.faq_entries USING btree (category_id);


--
-- Name: faq_entries_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX faq_entries_created_at_idx ON payload.faq_entries USING btree (created_at);


--
-- Name: faq_entries_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX faq_entries_updated_at_idx ON payload.faq_entries USING btree (updated_at);


--
-- Name: for_sale_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX for_sale_created_at_idx ON payload.for_sale USING btree (created_at);


--
-- Name: for_sale_rels_media_id_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX for_sale_rels_media_id_idx ON payload.for_sale_rels USING btree (media_id);


--
-- Name: for_sale_rels_order_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX for_sale_rels_order_idx ON payload.for_sale_rels USING btree ("order");


--
-- Name: for_sale_rels_parent_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX for_sale_rels_parent_idx ON payload.for_sale_rels USING btree (parent_id);


--
-- Name: for_sale_rels_path_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX for_sale_rels_path_idx ON payload.for_sale_rels USING btree (path);


--
-- Name: for_sale_slug_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE UNIQUE INDEX for_sale_slug_idx ON payload.for_sale USING btree (slug);


--
-- Name: for_sale_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX for_sale_updated_at_idx ON payload.for_sale USING btree (updated_at);


--
-- Name: heritage_timeline_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX heritage_timeline_created_at_idx ON payload.heritage_timeline USING btree (created_at);


--
-- Name: heritage_timeline_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX heritage_timeline_updated_at_idx ON payload.heritage_timeline USING btree (updated_at);


--
-- Name: legal_pages__status_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX legal_pages__status_idx ON payload.legal_pages USING btree (_status);


--
-- Name: legal_pages_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX legal_pages_created_at_idx ON payload.legal_pages USING btree (created_at);


--
-- Name: legal_pages_slug_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE UNIQUE INDEX legal_pages_slug_idx ON payload.legal_pages USING btree (slug);


--
-- Name: legal_pages_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX legal_pages_updated_at_idx ON payload.legal_pages USING btree (updated_at);


--
-- Name: media_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX media_created_at_idx ON payload.media USING btree (created_at);


--
-- Name: media_filename_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE UNIQUE INDEX media_filename_idx ON payload.media USING btree (filename);


--
-- Name: media_sizes_card_sizes_card_filename_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX media_sizes_card_sizes_card_filename_idx ON payload.media USING btree (sizes_card_filename);


--
-- Name: media_sizes_feature_sizes_feature_filename_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX media_sizes_feature_sizes_feature_filename_idx ON payload.media USING btree (sizes_feature_filename);


--
-- Name: media_sizes_thumbnail_sizes_thumbnail_filename_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX media_sizes_thumbnail_sizes_thumbnail_filename_idx ON payload.media USING btree (sizes_thumbnail_filename);


--
-- Name: media_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX media_updated_at_idx ON payload.media USING btree (updated_at);


--
-- Name: news__status_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX news__status_idx ON payload.news USING btree (_status);


--
-- Name: news_author_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX news_author_idx ON payload.news USING btree (author_id);


--
-- Name: news_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX news_created_at_idx ON payload.news USING btree (created_at);


--
-- Name: news_featured_image_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX news_featured_image_idx ON payload.news USING btree (featured_image_id);


--
-- Name: news_slug_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE UNIQUE INDEX news_slug_idx ON payload.news USING btree (slug);


--
-- Name: news_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX news_updated_at_idx ON payload.news USING btree (updated_at);


--
-- Name: payload_kv_key_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE UNIQUE INDEX payload_kv_key_idx ON payload.payload_kv USING btree (key);


--
-- Name: payload_locked_documents_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_locked_documents_created_at_idx ON payload.payload_locked_documents USING btree (created_at);


--
-- Name: payload_locked_documents_global_slug_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_locked_documents_global_slug_idx ON payload.payload_locked_documents USING btree (global_slug);


--
-- Name: payload_locked_documents_rels_about_pages_id_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_locked_documents_rels_about_pages_id_idx ON payload.payload_locked_documents_rels USING btree (about_pages_id);


--
-- Name: payload_locked_documents_rels_achievement_stats_id_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_locked_documents_rels_achievement_stats_id_idx ON payload.payload_locked_documents_rels USING btree (achievement_stats_id);


--
-- Name: payload_locked_documents_rels_articles_id_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_locked_documents_rels_articles_id_idx ON payload.payload_locked_documents_rels USING btree (articles_id);


--
-- Name: payload_locked_documents_rels_dog_photos_id_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_locked_documents_rels_dog_photos_id_idx ON payload.payload_locked_documents_rels USING btree (dog_photos_id);


--
-- Name: payload_locked_documents_rels_dogs_id_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_locked_documents_rels_dogs_id_idx ON payload.payload_locked_documents_rels USING btree (dogs_id);


--
-- Name: payload_locked_documents_rels_encyclopedia_id_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_locked_documents_rels_encyclopedia_id_idx ON payload.payload_locked_documents_rels USING btree (encyclopedia_id);


--
-- Name: payload_locked_documents_rels_faq_categories_id_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_locked_documents_rels_faq_categories_id_idx ON payload.payload_locked_documents_rels USING btree (faq_categories_id);


--
-- Name: payload_locked_documents_rels_faq_entries_id_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_locked_documents_rels_faq_entries_id_idx ON payload.payload_locked_documents_rels USING btree (faq_entries_id);


--
-- Name: payload_locked_documents_rels_for_sale_id_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_locked_documents_rels_for_sale_id_idx ON payload.payload_locked_documents_rels USING btree (for_sale_id);


--
-- Name: payload_locked_documents_rels_heritage_timeline_id_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_locked_documents_rels_heritage_timeline_id_idx ON payload.payload_locked_documents_rels USING btree (heritage_timeline_id);


--
-- Name: payload_locked_documents_rels_legal_pages_id_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_locked_documents_rels_legal_pages_id_idx ON payload.payload_locked_documents_rels USING btree (legal_pages_id);


--
-- Name: payload_locked_documents_rels_media_id_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_locked_documents_rels_media_id_idx ON payload.payload_locked_documents_rels USING btree (media_id);


--
-- Name: payload_locked_documents_rels_news_id_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_locked_documents_rels_news_id_idx ON payload.payload_locked_documents_rels USING btree (news_id);


--
-- Name: payload_locked_documents_rels_order_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_locked_documents_rels_order_idx ON payload.payload_locked_documents_rels USING btree ("order");


--
-- Name: payload_locked_documents_rels_parent_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_locked_documents_rels_parent_idx ON payload.payload_locked_documents_rels USING btree (parent_id);


--
-- Name: payload_locked_documents_rels_path_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_locked_documents_rels_path_idx ON payload.payload_locked_documents_rels USING btree (path);


--
-- Name: payload_locked_documents_rels_testimonials_id_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_locked_documents_rels_testimonials_id_idx ON payload.payload_locked_documents_rels USING btree (testimonials_id);


--
-- Name: payload_locked_documents_rels_users_id_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_locked_documents_rels_users_id_idx ON payload.payload_locked_documents_rels USING btree (users_id);


--
-- Name: payload_locked_documents_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_locked_documents_updated_at_idx ON payload.payload_locked_documents USING btree (updated_at);


--
-- Name: payload_migrations_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_migrations_created_at_idx ON payload.payload_migrations USING btree (created_at);


--
-- Name: payload_migrations_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_migrations_updated_at_idx ON payload.payload_migrations USING btree (updated_at);


--
-- Name: payload_preferences_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_preferences_created_at_idx ON payload.payload_preferences USING btree (created_at);


--
-- Name: payload_preferences_key_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_preferences_key_idx ON payload.payload_preferences USING btree (key);


--
-- Name: payload_preferences_rels_order_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_preferences_rels_order_idx ON payload.payload_preferences_rels USING btree ("order");


--
-- Name: payload_preferences_rels_parent_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_preferences_rels_parent_idx ON payload.payload_preferences_rels USING btree (parent_id);


--
-- Name: payload_preferences_rels_path_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_preferences_rels_path_idx ON payload.payload_preferences_rels USING btree (path);


--
-- Name: payload_preferences_rels_users_id_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_preferences_rels_users_id_idx ON payload.payload_preferences_rels USING btree (users_id);


--
-- Name: payload_preferences_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX payload_preferences_updated_at_idx ON payload.payload_preferences USING btree (updated_at);


--
-- Name: site_settings_social_links_order_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX site_settings_social_links_order_idx ON payload.site_settings_social_links USING btree (_order);


--
-- Name: site_settings_social_links_parent_id_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX site_settings_social_links_parent_id_idx ON payload.site_settings_social_links USING btree (_parent_id);


--
-- Name: testimonials_avatar_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX testimonials_avatar_idx ON payload.testimonials USING btree (avatar_id);


--
-- Name: testimonials_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX testimonials_created_at_idx ON payload.testimonials USING btree (created_at);


--
-- Name: testimonials_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX testimonials_updated_at_idx ON payload.testimonials USING btree (updated_at);


--
-- Name: users_created_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX users_created_at_idx ON payload.users USING btree (created_at);


--
-- Name: users_email_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE UNIQUE INDEX users_email_idx ON payload.users USING btree (email);


--
-- Name: users_sessions_order_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX users_sessions_order_idx ON payload.users_sessions USING btree (_order);


--
-- Name: users_sessions_parent_id_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX users_sessions_parent_id_idx ON payload.users_sessions USING btree (_parent_id);


--
-- Name: users_updated_at_idx; Type: INDEX; Schema: payload; Owner: -
--

CREATE INDEX users_updated_at_idx ON payload.users USING btree (updated_at);


--
-- Name: idx_dogs_activated; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_dogs_activated ON public.dogs USING btree (activated);


--
-- Name: idx_dogs_dam; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_dogs_dam ON public.dogs USING btree (dam);


--
-- Name: idx_dogs_excellent; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_dogs_excellent ON public.dogs USING btree (grade) WHERE (((grade)::text = 'Ex'::text) AND ((name)::text ~~ 'Rhosyn%'::text) AND (activated = true));


--
-- Name: idx_dogs_female; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_dogs_female ON public.dogs USING btree (is_female) WHERE ((is_female = true) AND (activated = true));


--
-- Name: idx_dogs_name; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_dogs_name ON public.dogs USING btree (name);


--
-- Name: idx_dogs_name_lower; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_dogs_name_lower ON public.dogs USING btree (lower((name)::text));


--
-- Name: idx_dogs_name_normalized; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_dogs_name_normalized ON public.dogs USING btree (public.normalize_dog_name((name)::text));


--
-- Name: idx_dogs_sire; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_dogs_sire ON public.dogs USING btree (sire);


--
-- Name: idx_dogs_stud; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_dogs_stud ON public.dogs USING btree (is_stud_dog) WHERE ((is_stud_dog = true) AND (activated = true));


--
-- Name: idx_dogs_upcoming; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_dogs_upcoming ON public.dogs USING btree (is_upcoming) WHERE ((is_upcoming = true) AND (activated = true));


--
-- Name: idx_email_verification_cleanup; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_email_verification_cleanup ON public.email_verifications USING btree (expires_at) WHERE (verified = false);


--
-- Name: idx_email_verification_lookup; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_email_verification_lookup ON public.email_verifications USING btree (email, code) WHERE (verified = false);


--
-- Name: idx_email_verification_rate_limit; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_email_verification_rate_limit ON public.email_verifications USING btree (ip_address, created_at);


--
-- Name: idx_newsletter_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_newsletter_active ON public.newsletter_subscribers USING btree (is_active) WHERE (is_active = true);


--
-- Name: idx_newsletter_confirmation; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_newsletter_confirmation ON public.newsletter_subscribers USING btree (confirmation_token) WHERE (confirmation_token IS NOT NULL);


--
-- Name: idx_newsletter_email; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_newsletter_email ON public.newsletter_subscribers USING btree (lower((email)::text));


--
-- Name: idx_slideshow_photos_order; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_slideshow_photos_order ON public.slideshow_photos USING btree (slideshow_id, display_order);


--
-- Name: dogs update_dogs_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_dogs_updated_at BEFORE UPDATE ON public.dogs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: slideshows update_slideshows_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_slideshows_updated_at BEFORE UPDATE ON public.slideshows FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: _articles_v _articles_v_parent_id_articles_id_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload._articles_v
    ADD CONSTRAINT _articles_v_parent_id_articles_id_fk FOREIGN KEY (parent_id) REFERENCES payload.articles(id) ON DELETE SET NULL;


--
-- Name: _articles_v _articles_v_version_author_id_users_id_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload._articles_v
    ADD CONSTRAINT _articles_v_version_author_id_users_id_fk FOREIGN KEY (version_author_id) REFERENCES payload.users(id) ON DELETE SET NULL;


--
-- Name: _articles_v _articles_v_version_featured_image_id_media_id_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload._articles_v
    ADD CONSTRAINT _articles_v_version_featured_image_id_media_id_fk FOREIGN KEY (version_featured_image_id) REFERENCES payload.media(id) ON DELETE SET NULL;


--
-- Name: _legal_pages_v _legal_pages_v_parent_id_legal_pages_id_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload._legal_pages_v
    ADD CONSTRAINT _legal_pages_v_parent_id_legal_pages_id_fk FOREIGN KEY (parent_id) REFERENCES payload.legal_pages(id) ON DELETE SET NULL;


--
-- Name: _news_v _news_v_parent_id_news_id_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload._news_v
    ADD CONSTRAINT _news_v_parent_id_news_id_fk FOREIGN KEY (parent_id) REFERENCES payload.news(id) ON DELETE SET NULL;


--
-- Name: _news_v _news_v_version_author_id_users_id_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload._news_v
    ADD CONSTRAINT _news_v_version_author_id_users_id_fk FOREIGN KEY (version_author_id) REFERENCES payload.users(id) ON DELETE SET NULL;


--
-- Name: _news_v _news_v_version_featured_image_id_media_id_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload._news_v
    ADD CONSTRAINT _news_v_version_featured_image_id_media_id_fk FOREIGN KEY (version_featured_image_id) REFERENCES payload.media(id) ON DELETE SET NULL;


--
-- Name: about_pages about_pages_author_id_users_id_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.about_pages
    ADD CONSTRAINT about_pages_author_id_users_id_fk FOREIGN KEY (author_id) REFERENCES payload.users(id) ON DELETE SET NULL;


--
-- Name: articles articles_author_id_users_id_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.articles
    ADD CONSTRAINT articles_author_id_users_id_fk FOREIGN KEY (author_id) REFERENCES payload.users(id) ON DELETE SET NULL;


--
-- Name: articles articles_featured_image_id_media_id_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.articles
    ADD CONSTRAINT articles_featured_image_id_media_id_fk FOREIGN KEY (featured_image_id) REFERENCES payload.media(id) ON DELETE SET NULL;


--
-- Name: encyclopedia_rels encyclopedia_rels_encyclopedia_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.encyclopedia_rels
    ADD CONSTRAINT encyclopedia_rels_encyclopedia_fk FOREIGN KEY (encyclopedia_id) REFERENCES payload.encyclopedia(id) ON DELETE CASCADE;


--
-- Name: encyclopedia_rels encyclopedia_rels_parent_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.encyclopedia_rels
    ADD CONSTRAINT encyclopedia_rels_parent_fk FOREIGN KEY (parent_id) REFERENCES payload.encyclopedia(id) ON DELETE CASCADE;


--
-- Name: faq_entries faq_entries_category_id_faq_categories_id_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.faq_entries
    ADD CONSTRAINT faq_entries_category_id_faq_categories_id_fk FOREIGN KEY (category_id) REFERENCES payload.faq_categories(id) ON DELETE SET NULL;


--
-- Name: for_sale_rels for_sale_rels_media_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.for_sale_rels
    ADD CONSTRAINT for_sale_rels_media_fk FOREIGN KEY (media_id) REFERENCES payload.media(id) ON DELETE CASCADE;


--
-- Name: for_sale_rels for_sale_rels_parent_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.for_sale_rels
    ADD CONSTRAINT for_sale_rels_parent_fk FOREIGN KEY (parent_id) REFERENCES payload.for_sale(id) ON DELETE CASCADE;


--
-- Name: news news_author_id_users_id_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.news
    ADD CONSTRAINT news_author_id_users_id_fk FOREIGN KEY (author_id) REFERENCES payload.users(id) ON DELETE SET NULL;


--
-- Name: news news_featured_image_id_media_id_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.news
    ADD CONSTRAINT news_featured_image_id_media_id_fk FOREIGN KEY (featured_image_id) REFERENCES payload.media(id) ON DELETE SET NULL;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_about_pages_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_about_pages_fk FOREIGN KEY (about_pages_id) REFERENCES payload.about_pages(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_achievement_stats_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_achievement_stats_fk FOREIGN KEY (achievement_stats_id) REFERENCES payload.achievement_stats(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_articles_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_articles_fk FOREIGN KEY (articles_id) REFERENCES payload.articles(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_dog_photos_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_dog_photos_fk FOREIGN KEY (dog_photos_id) REFERENCES payload.dog_photos(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_dogs_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_dogs_fk FOREIGN KEY (dogs_id) REFERENCES payload.dogs(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_encyclopedia_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_encyclopedia_fk FOREIGN KEY (encyclopedia_id) REFERENCES payload.encyclopedia(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_faq_categories_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_faq_categories_fk FOREIGN KEY (faq_categories_id) REFERENCES payload.faq_categories(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_faq_entries_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_faq_entries_fk FOREIGN KEY (faq_entries_id) REFERENCES payload.faq_entries(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_for_sale_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_for_sale_fk FOREIGN KEY (for_sale_id) REFERENCES payload.for_sale(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_heritage_timeline_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_heritage_timeline_fk FOREIGN KEY (heritage_timeline_id) REFERENCES payload.heritage_timeline(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_legal_pages_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_legal_pages_fk FOREIGN KEY (legal_pages_id) REFERENCES payload.legal_pages(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_media_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_media_fk FOREIGN KEY (media_id) REFERENCES payload.media(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_news_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_news_fk FOREIGN KEY (news_id) REFERENCES payload.news(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_parent_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_parent_fk FOREIGN KEY (parent_id) REFERENCES payload.payload_locked_documents(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_testimonials_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_testimonials_fk FOREIGN KEY (testimonials_id) REFERENCES payload.testimonials(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_users_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_users_fk FOREIGN KEY (users_id) REFERENCES payload.users(id) ON DELETE CASCADE;


--
-- Name: payload_preferences_rels payload_preferences_rels_parent_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_preferences_rels
    ADD CONSTRAINT payload_preferences_rels_parent_fk FOREIGN KEY (parent_id) REFERENCES payload.payload_preferences(id) ON DELETE CASCADE;


--
-- Name: payload_preferences_rels payload_preferences_rels_users_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.payload_preferences_rels
    ADD CONSTRAINT payload_preferences_rels_users_fk FOREIGN KEY (users_id) REFERENCES payload.users(id) ON DELETE CASCADE;


--
-- Name: site_settings_social_links site_settings_social_links_parent_id_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.site_settings_social_links
    ADD CONSTRAINT site_settings_social_links_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES payload.site_settings(id) ON DELETE CASCADE;


--
-- Name: testimonials testimonials_avatar_id_media_id_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.testimonials
    ADD CONSTRAINT testimonials_avatar_id_media_id_fk FOREIGN KEY (avatar_id) REFERENCES payload.media(id) ON DELETE SET NULL;


--
-- Name: users_sessions users_sessions_parent_id_fk; Type: FK CONSTRAINT; Schema: payload; Owner: -
--

ALTER TABLE ONLY payload.users_sessions
    ADD CONSTRAINT users_sessions_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES payload.users(id) ON DELETE CASCADE;


--
-- Name: slideshow_photos slideshow_photos_slideshow_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.slideshow_photos
    ADD CONSTRAINT slideshow_photos_slideshow_id_fkey FOREIGN KEY (slideshow_id) REFERENCES public.slideshows(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict 8PPkDspUfrU0PTjknpfcA2J64AV1Fqu1qc1sKM7FryXdtGAzUcTXAVZ5T1JLOGi


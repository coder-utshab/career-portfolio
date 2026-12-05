import { useSyncExternalStore } from "react";
import { supabase } from "./supabase";

const CACHE_KEY = "portfolio-content-v2";
export const uid = () => Math.random().toString(36).slice(2, 9);

export const defaults = {
  profile: {
    name: "Utshab Kumar Ghosh",
    role: "B.Tech CSE Student | Aspiring Web Developer",
    about:
      "I'm a Computer Science and Engineering student at Parul University with a strong interest in web development. I enjoy creating clean, responsive and user-friendly web experiences using modern technologies. I'm always eager to learn, improve my skills and turn ideas into practical projects.",
    email: "ghoshutshob470@gmail.com",
    phone: "+91 7430974244",
    whatsapp: "https://wa.me/917430974244",
    github: "https://github.com/coder-utshab",
    photo: "/images/profile.png",
  },
  education: [
    { id: uid(), published: true, title: "B.Tech in Computer Science & Engineering", institute: "Parul University", location: "Vadodara, Gujarat, India", duration: "July 2024 – Present", result: "Currently Pursuing" },
    { id: uid(), published: true, title: "Diploma in Engineering", institute: "Magura Polytechnic Institute", location: "Magura, Bangladesh", duration: "January 2018 – December 2022", result: "CGPA: 4.46 / 5.00" },
  ],
  certificates: [
    { id: uid(), published: true, title: "AI Fundamentals: Foundations for Understanding AI", institute: "Cisco Networking Academy in collaboration with IBM SkillsBuild", duration: "Issued: September 29, 2026", image: "/certificates/Screenshot%202026-11-28%20234020.png", type: "AI & Technology" },
    { id: uid(), published: true, title: "AWS Academy Graduate – Cloud Foundations", institute: "AWS Academy", duration: "20 Training Hours • Issued: 08/08/2026", image: "/certificates/1786459414887.jpg", type: "Cloud Computing" },
  ],
  skills: ["HTML5","CSS3","JavaScript","React.js","Java","Bootstrap","Tailwind CSS","Responsive Web Design","Flexbox","CSS Grid"].map((name) => ({ id: uid(), published: true, name })),
  projects: [
    { id: uid(), published: true, title: "Memorable Water Bottle", description: "A React-based project focused on building an interactive interface for exploring and managing water bottle information.", tech: "React.js", link: "https://github.com/coder-utshab/react-memorable-water-bottle" },
    { id: uid(), published: true, title: "Phone Hunter API", description: "A JavaScript application that uses API integration to fetch and display phone information in a user-friendly interface.", tech: "JavaScript • API", link: "https://github.com/coder-utshab/phone-hunter-api" },
    { id: uid(), published: true, title: "Smart Ticketing", description: "A web development project focused on creating a ticketing experience through a practical and user-friendly interface.", tech: "Web Development", link: "https://github.com/coder-utshab/smart-tickiting" },
    { id: uid(), published: true, title: "Knowledge Cafe", description: "A React-based project for presenting and exploring article content with a clean and organized interface.", tech: "React.js • Tailwind CSS", link: "https://github.com/coder-utshab/cd-react-knowledge-cafe-code-.-react" },
  ],
};

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? { ...defaults, ...JSON.parse(raw) } : defaults;
  } catch {
    return defaults;
  }
}

function writeCache(value) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(value));
  } catch {
    /* cache is optional */
  }
}

let current = readCache();
const listeners = new Set();

function setCurrent(next) {
  current = next;
  writeCache(next);
  listeners.forEach((listener) => listener());
}

async function fetchRemote() {
  const { data, error } = await supabase
    .from("site_content")
    .select("data")
    .eq("id", 1)
    .maybeSingle();
  if (!error && data?.data) setCurrent({ ...defaults, ...data.data });
}
fetchRemote();

export async function saveContent(next) {
  const { error } = await supabase
    .from("site_content")
    .upsert({ id: 1, data: next, updated_at: new Date().toISOString() });
  if (error) return { ok: false, error: error.message };
  setCurrent(next);
  return { ok: true };
}

export async function uploadImage(file) {
  const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
  const path = `${Date.now()}-${uid()}.${ext}`;
  const { error } = await supabase.storage
    .from("portfolio-images")
    .upload(path, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) throw error;
  return supabase.storage.from("portfolio-images").getPublicUrl(path).data.publicUrl;
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useContent() {
  return useSyncExternalStore(subscribe, () => current);
}
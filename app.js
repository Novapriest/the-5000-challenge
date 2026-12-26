// The 5,000 Challenge
// Add your Supabase project URL and anon key below after creating your project.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";
const FACEBOOK_PROFILE = "https://www.facebook.com/bertuskriel85";
const CAMPAIGN_TEXT = "Can we reach 5,000 genuine Facebook followers in 24 hours? Join The 5,000 Challenge and share the movement!";

const configured = SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("YOUR_") &&
  !SUPABASE_ANON_KEY.includes("YOUR_");

const supabase = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const $ = (id) => document.getElementById(id);
let referralCode = null;

function makeLocalCode() {
  return "GUEST" + Math.random().toString(36).slice(2, 8).toUpperCase();
}
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2600);
}
function currentShareUrl() {
  const url = new URL(window.location.href);
  if (referralCode) url.searchParams.set("ref", referralCode);
  return url.toString();
}
function updateShareLink() {
  $("referral-link").value = currentShareUrl();
}
async function setupCampaign() {
  $("year").textContent = new Date().getFullYear();
  const incomingRef = new URLSearchParams(window.location.search).get("ref");
  if (supabase) {
    try {
      const { data: code, error: codeError } = await supabase.rpc("get_or_create_referral_code");
      if (codeError) throw codeError;
      referralCode = code;
      const { error: visitError } = await supabase.rpc("record_campaign_visit", {
        p_ref_code: incomingRef || null
      });
      if (visitError) throw visitError;
      const { data: stats, error: statsError } = await supabase.rpc("get_campaign_stats");
      if (statsError) throw statsError;
      if (stats) {
        $("visit-count").textContent = Number(stats.total_visits || 0).toLocaleString();
        $("referral-count").textContent = Number(stats.referral_visits || 0).toLocaleString();
      }
      $("share-status").textContent = "ACTIVE";
    } catch (error) {
      console.error("Supabase setup error:", error);
      referralCode = localStorage.getItem("challenge_ref_code") || makeLocalCode();
      localStorage.setItem("challenge_ref_code", referralCode);
      $("visit-count").textContent = "—";
      $("referral-count").textContent = "—";
      $("share-status").textContent = "OFFLINE";
    }
  } else {
    referralCode = localStorage.getItem("challenge_ref_code") || makeLocalCode();
    localStorage.setItem("challenge_ref_code", referralCode);
    $("visit-count").textContent = "—";
    $("referral-count").textContent = "—";
    $("share-status").textContent = "SETUP";
  }
  updateShareLink();
}
async function copyReferralLink() {
  const link = currentShareUrl();
  try {
    await navigator.clipboard.writeText(link);
    $("copy-feedback").textContent = "Copied! Send your personal link to your friends.";
    showToast("Your personal link has been copied.");
  } catch {
    $("referral-link").select();
    document.execCommand("copy");
    showToast("Your personal link is ready to copy.");
  }
}
function shareFacebook() {
  const shareUrl = encodeURIComponent(currentShareUrl());
  window.open(`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`, "_blank", "noopener,noreferrer");
}
function shareWhatsApp() {
  const message = `${CAMPAIGN_TEXT}\n${currentShareUrl()}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
}
$("copy-button").addEventListener("click", copyReferralLink);
$("facebook-share-button").addEventListener("click", shareFacebook);
$("whatsapp-button").addEventListener("click", shareWhatsApp);
$("share-button").addEventListener("click", async () => {
  if (navigator.share) {
    try { await navigator.share({ title: "The 5,000 Challenge", text: CAMPAIGN_TEXT, url: currentShareUrl() }); }
    catch (error) { if (error.name !== "AbortError") shareFacebook(); }
  } else {
    shareFacebook();
  }
});
setupCampaign();

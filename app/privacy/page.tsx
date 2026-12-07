import type { Metadata } from "next";
import Link from "next/link";

import { buildPageMetadata } from "@/lib/content";

export const metadata: Metadata = buildPageMetadata(
  {
    title: "Privacy",
    description: "What ravindrassk.com records about visits and reader feedback, and what it never collects.",
  },
  "/privacy",
);

const UPDATED = "December 7, 2026";

export default function PrivacyPage() {
  return (
    <main id="main-content" className="page-shell">
      <section className="section">
        <div className="container privacy-page">
          <span className="eyebrow">Privacy</span>
          <h1 className="page-title">Privacy, in plain words</h1>
          <p className="page-copy">
            This site counts visits so I can see which articles help people, and lets readers send feedback if they
            want to. It does not use advertising trackers or sell anything. Last updated {UPDATED}.
          </p>

          <h2>What is recorded on every visit</h2>
          <ul>
            <li>The page you opened, and the pages you move to on this site.</li>
            <li>
              Your approximate location (country, region and city) as estimated by the hosting provider. Map points
              are rounded to about 11&nbsp;km.
            </li>
            <li>The website that sent you here (for example “linkedin.com”), only the site name, never the full link.</li>
            <li>A short campaign tag if the link you used had one, such as <code>?ref=share</code>.</li>
            <li>Device type only: phone, tablet or desktop.</li>
          </ul>

          <h2>What is never recorded</h2>
          <ul>
            <li>Your IP address. It is turned into a salted one-way code to count unique visitors, and the address itself is not stored.</li>
            <li>Your browser or device details, cookies for tracking, or anything you type into a URL.</li>
            <li>Your name or identity, unless you choose to send it (see below).</li>
          </ul>

          <h2>Feedback you choose to send</h2>
          <p>
            The “Was this useful?” box at the end of articles stores your answer, the page, your country and city, and
            anything you choose: what you use the site for, your career stage (student, professional and so on), a comment, and an email address if you want a reply. Age and date of birth are never asked for. Your
            email is only used to reply to you, and never shared or added to a mailing list.
          </p>

          <h2>Storage and deletion</h2>
          <p>
            Data is kept in a private database used only for this site. Feedback keeps the most recent 500 entries,
            and older ones are removed automatically. To have your feedback or email deleted, or to ask what is held,
            email <a href="mailto:ravindrassk1304@gmail.com">ravindrassk1304@gmail.com</a>.
          </p>

          <p className="privacy-page__back">
            <Link className="inline-link" href="/">
              Back to home <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

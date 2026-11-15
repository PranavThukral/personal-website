import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link className="footer-name" href="/">
        Pranav Thukral
      </Link>
      <span>
        Made with curiosity. <span aria-hidden="true">↗</span>
      </span>
    </footer>
  );
}

import { Link } from "wouter";
import { Ticket } from "lucide-react";
import { SiFacebook, SiX, SiInstagram, SiLinkedin } from "react-icons/si";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const footerSections = [
    {
      title: "For Attendees",
      links: [
        { name: "Browse Events", href: "/events" },
        { name: "How It Works", href: "/how-it-works" },
        { name: "Mobile App", href: "/mobile" },
        { name: "Customer Support", href: "/support" },
      ],
    },
    {
      title: "For Organizers",
      links: [
        { name: "Create Event", href: "/organizer" },
        { name: "Pricing", href: "/pricing" },
        { name: "Resources", href: "/resources" },
        { name: "Organizer Help", href: "/organizer-help" },
      ],
    },
    {
      title: "Company",
      links: [
        { name: "About Us", href: "/about" },
        { name: "Careers", href: "/careers" },
        { name: "Privacy Policy", href: "/privacy" },
        { name: "Terms of Service", href: "/terms" },
      ],
    },
  ];

  const socialLinks = [
    { Icon: SiFacebook, href: "https://facebook.com/yolotickets", label: "Facebook" },
    { Icon: SiX, href: "https://x.com/yolotickets", label: "X" },
    { Icon: SiInstagram, href: "https://instagram.com/yolotickets", label: "Instagram" },
    { Icon: SiLinkedin, href: "https://linkedin.com/company/yolotickets", label: "LinkedIn" },
  ];

  return (
    <footer className="bg-foreground text-background py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div>
            <Link href="/" className="flex items-center space-x-2 mb-4" data-testid="footer-logo">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Ticket className="text-primary-foreground w-5 h-5" />
              </div>
              <span className="text-2xl font-bold">YoloTickets</span>
            </Link>
            <p className="text-background/70 mb-4">
              Kenya's premier event ticketing platform. Discover amazing events and book tickets securely.
            </p>
            <div className="flex space-x-4">
              {socialLinks.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-background/70 hover:text-primary transition-colors"
                  aria-label={label}
                  data-testid={`social-link-${label.toLowerCase()}`}
                >
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>
          
          {/* Footer Links */}
          {footerSections.map((section) => (
            <div key={section.title}>
              <h3 className="font-semibold mb-4" data-testid={`footer-section-${section.title.toLowerCase().replace(' ', '-')}`}>
                {section.title}
              </h3>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <Link href={link.href}>
                      <span 
                        className="text-background/70 hover:text-primary transition-colors cursor-pointer"
                        data-testid={`footer-link-${link.name.toLowerCase().replace(' ', '-')}`}
                      >
                        {link.name}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        
        {/* Bottom Section */}
        <div className="border-t border-background/20 mt-8 pt-8 text-center">
          <p className="text-background/70" data-testid="footer-copyright">
            &copy; {currentYear} YoloTickets.co.ke. All rights reserved. | 
            Secure payments powered by M-Pesa and Visa
          </p>
        </div>
      </div>
    </footer>
  );
}

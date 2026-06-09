import React from "react";
import { Heart } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t-4 border-primary/20 bg-card/50 mt-auto relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-lg font-black font-heading">BLOX<span className="text-primary">SCRIPT</span></span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Premium AI-powered Roblox script generation. Build games faster with intelligent Luau code.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-sm uppercase tracking-wider text-primary mb-4">Product</h4>
            <div className="space-y-2">
              <Link to="/generate" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Script Generator</Link>
              <Link to="/pricing"  className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Pricing</Link>
            </div>
          </div>
          <div>
            <h4 className="font-bold text-sm uppercase tracking-wider text-accent mb-4">Legal</h4>
            <div className="space-y-2">
              <span className="block text-sm text-muted-foreground">Terms of Service</span>
              <span className="block text-sm text-muted-foreground">Privacy Policy</span>
            </div>
          </div>
        </div>
        <div className="border-t-2 border-border mt-8 pt-6 flex items-center justify-center">
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            Made with <Heart className="w-3 h-3 text-destructive" /> for Roblox developers
          </p>
        </div>
      </div>
    </footer>
  );
}

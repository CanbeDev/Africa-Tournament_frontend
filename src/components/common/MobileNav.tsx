import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

const MobileNav = ({ isOpen, onClose, children }: MobileNavProps) => {
  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="left" className="w-[80%] max-w-[350px] p-0">
        <nav className="flex flex-col h-full bg-background">
          <div className="p-4 border-b">
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-6 w-6" />
            </Button>
          </div>
          <div className="flex-1 overflow-auto py-4">
            {children}
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
};

export default MobileNav;
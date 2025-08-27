import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { Ticket, ShoppingCart, Menu, User, LogOut, Settings } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export default function Header() {
  const { isAuthenticated, user } = useAuth();
  const { cartItemsCount } = useCart();
  const [location] = useLocation();

  const navigation = [
    { name: "Browse Events", href: "/events" },
    { name: "Categories", href: "/events?category=all" },
    { name: "Organize", href: "/organizer" },
  ];

  const MobileMenu = () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className="md:hidden" data-testid="button-mobile-menu">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-80">
        <div className="flex flex-col space-y-4 mt-8">
          {navigation.map((item) => (
            <Link key={item.name} href={item.href}>
              <Button 
                variant="ghost" 
                className="w-full justify-start"
                data-testid={`mobile-link-${item.name.toLowerCase().replace(' ', '-')}`}
              >
                {item.name}
              </Button>
            </Link>
          ))}
          
          {isAuthenticated ? (
            <>
              <Link href="/cart">
                <Button variant="ghost" className="w-full justify-start" data-testid="mobile-link-cart">
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Cart ({cartItemsCount})
                </Button>
              </Link>
              <Button 
                variant="ghost" 
                className="w-full justify-start text-red-600 hover:text-red-700"
                onClick={() => {
                  fetch('/api/logout', { method: 'POST' })
                    .then(() => window.location.href = '/')
                    .catch(() => window.location.href = '/')
                }}
                data-testid="mobile-button-logout"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </>
          ) : (
            <div className="space-y-2">
              <Link href="/auth">
                <Button 
                  variant="outline" 
                  className="w-full"
                  data-testid="mobile-button-signin"
                >
                  Sign In
                </Button>
              </Link>
              <Link href="/auth">
                <Button 
                  className="w-full"
                  data-testid="mobile-button-signup"
                >
                  Sign Up
                </Button>
              </Link>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );

  const UserMenu = () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="flex items-center space-x-2" data-testid="button-user-menu">
          {user?.profileImageUrl ? (
            <img 
              src={user.profileImageUrl} 
              alt="Profile" 
              className="w-8 h-8 rounded-full object-cover"
            />
          ) : (
            <User className="w-5 h-5" />
          )}
          <span className="hidden md:inline">{user?.firstName || 'User'}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem asChild>
          <Link href="/profile" className="flex items-center">
            <User className="w-4 h-4 mr-2" />
            Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/orders" className="flex items-center">
            <Ticket className="w-4 h-4 mr-2" />
            My Orders
          </Link>
        </DropdownMenuItem>
        {(user?.role === 'organizer' || user?.role === 'admin') && (
          <DropdownMenuItem asChild>
            <Link href="/organizer" className="flex items-center">
              <Settings className="w-4 h-4 mr-2" />
              Organizer Dashboard
            </Link>
          </DropdownMenuItem>
        )}
        {user?.role === 'admin' && (
          <DropdownMenuItem asChild>
            <Link href="/admin" className="flex items-center">
              <Settings className="w-4 h-4 mr-2" />
              Admin Dashboard
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem 
          className="text-red-600 focus:text-red-700"
          onClick={() => {
            fetch('/api/logout', { method: 'POST' })
              .then(() => window.location.href = '/')
              .catch(() => window.location.href = '/')
          }}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <header className="bg-background border-b border-border shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href={isAuthenticated ? "/" : "/"} className="flex items-center space-x-2" data-testid="link-home">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Ticket className="text-primary-foreground w-5 h-5" />
            </div>
            <div className="flex items-center">
              <span className="text-2xl font-bold text-foreground">YoloTickets</span>
              <span className="text-sm text-muted-foreground ml-1">.co.ke</span>
            </div>
          </Link>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navigation.map((item) => (
              <Link key={item.name} href={item.href}>
                <Button 
                  variant="ghost" 
                  className={`hover:text-primary transition-colors ${
                    location === item.href ? 'text-primary' : 'text-foreground'
                  }`}
                  data-testid={`link-${item.name.toLowerCase().replace(' ', '-')}`}
                >
                  {item.name}
                </Button>
              </Link>
            ))}
          </nav>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                {/* Shopping Cart */}
                <Link href="/cart">
                  <Button variant="ghost" size="sm" className="relative hidden md:flex" data-testid="button-cart">
                    <ShoppingCart className="h-5 w-5" />
                    {cartItemsCount > 0 && (
                      <Badge 
                        variant="destructive" 
                        className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
                        data-testid="badge-cart-count"
                      >
                        {cartItemsCount}
                      </Badge>
                    )}
                  </Button>
                </Link>

                {/* User Menu */}
                <div className="hidden md:block">
                  <UserMenu />
                </div>
              </>
            ) : (
              <div className="hidden md:flex items-center space-x-2">
                <Link href="/auth">
                  <Button 
                    variant="outline"
                    data-testid="button-signin"
                  >
                    Sign In
                  </Button>
                </Link>
                <Link href="/auth">
                  <Button 
                    data-testid="button-signup"
                  >
                    Sign Up
                  </Button>
                </Link>
              </div>
            )}

            {/* Mobile Menu */}
            <MobileMenu />
          </div>
        </div>
      </div>
    </header>
  );
}

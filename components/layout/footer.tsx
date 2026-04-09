export function Footer() {
  return (
    <footer className="border-t bg-muted/50 py-8 md:py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-semibold mb-3">SmartParking</h3>
            <p className="text-sm text-muted-foreground">
              Modern parking solutions for your city.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">For Customers</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="/search" className="hover:text-foreground transition-colors">Find Parking</a></li>
              <li><a href="/customer/dashboard" className="hover:text-foreground transition-colors">My Bookings</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">How it Works</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">For Owners</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="/signup" className="hover:text-foreground transition-colors">List Your Garage</a></li>
              <li><a href="/garage-owner/dashboard" className="hover:text-foreground transition-colors">Dashboard</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Resources</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">Company</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-colors">About</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Privacy</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Terms</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; 2024 SmartParking. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

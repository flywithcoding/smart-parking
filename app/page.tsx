import Link from 'next/link';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FeaturedGarages } from '@/components/featured-garages';
import { MapPin, Clock, Shield, Zap, TrendingUp, Lock } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative py-12 md:py-24 bg-gradient-to-br from-primary/10 via-background to-background overflow-hidden">
          <div className="absolute inset-0 opacity-30">
            <div className="absolute top-0 -right-40 w-80 h-80 bg-primary rounded-full mix-blend-multiply filter blur-3xl"></div>
            <div className="absolute -bottom-8 left-20 w-80 h-80 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl"></div>
          </div>
          
          <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-balance">
                Find Perfect Parking in Seconds
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 text-balance">
                Book secure parking spaces with real-time availability, transparent pricing, and 24/7 support.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" asChild>
                  <Link href="/search">Find Parking</Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/signup?role=garage_owner">List Your Garage</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Featured garages */}
        <section className="border-t border-neutral-100 bg-neutral-50/80 py-12 md:py-20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-10 text-center">
              <h2 className="text-3xl font-bold tracking-tight text-neutral-900 md:text-4xl">
                Parking near you
              </h2>
              <p className="mt-3 text-lg text-neutral-600">
                Browse verified garages with live availability and clear hourly rates.
              </p>
            </div>
            <FeaturedGarages />
            <div className="mt-10 text-center">
              <Button variant="outline" size="lg" asChild>
                <Link href="/search">View all parking</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-12 md:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose SmartParking?</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Experience the future of parking with our innovative platform.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <Card>
                <CardHeader>
                  <MapPin className="w-8 h-8 text-primary mb-2" />
                  <CardTitle>Real-Time Availability</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">
                  See available spaces instantly and book with confidence. No more circling around looking for parking.
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <Shield className="w-8 h-8 text-primary mb-2" />
                  <CardTitle>24/7 Security</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">
                  Your vehicle is protected with 24/7 CCTV monitoring and professional security personnel.
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <Clock className="w-8 h-8 text-primary mb-2" />
                  <CardTitle>Flexible Booking</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">
                  Book hourly, daily, or monthly. Cancel anytime with our flexible pricing plans.
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <Zap className="w-8 h-8 text-primary mb-2" />
                  <CardTitle>Easy Payment</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">
                  Secure payments with multiple options. Transparent pricing with no hidden fees.
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <Lock className="w-8 h-8 text-primary mb-2" />
                  <CardTitle>Verified Spaces</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">
                  All parking spaces are verified and reviewed by our community of users.
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <TrendingUp className="w-8 h-8 text-primary mb-2" />
                  <CardTitle>Earn Money</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">
                  Garage owners can list spaces and earn passive income from unused parking capacity.
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-12 md:py-24 bg-primary/5">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Find Your Perfect Parking?</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join thousands of users who trust SmartParking for their parking needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link href="/search">Search Parking Spaces</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/login">Sign In</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

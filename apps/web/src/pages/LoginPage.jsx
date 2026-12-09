import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Shield, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';

import pb from '@/lib/pocketbaseClient.js';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Redirect if already logged in
  useEffect(() => {
    if (pb.authStore.isValid) {
      navigate(location.state?.from || '/');
    }
  }, [navigate, location]);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      email: '',
      password: '',
      remember: false
    }
  });

  const onSubmit = async (data) => {
    setIsLoading(true);
    setAuthError('');
    
    try {
      await pb.collection('users').authWithPassword(data.email, data.password, {
        $autoCancel: false
      });
      
      toast.success('Successfully logged in');
      
      // Navigate to the page they tried to visit, or home
      const destination = location.state?.from || '/';
      navigate(destination, { replace: true });
      
    } catch (error) {
      console.error('Login error:', error);
      setAuthError(
        error.response?.message || 
        'Invalid email or password. Please try again.'
      );
      toast.error('Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Login | PhycoDatabase</title>
        <meta name="description" content="Sign in to your PhycoDatabase account to access administrative features and manage content." />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <main className="flex-1 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
          {/* Subtle background decoration */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden flex justify-center items-center">
            <div className="w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -translate-y-1/4" />
          </div>

          <div className="w-full max-w-md relative z-10">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 text-primary mb-6 shadow-sm">
                <Shield className="w-8 h-8" />
              </div>
              <h1 className="text-3xl font-extrabold text-foreground tracking-tight mb-2">
                Welcome Back
              </h1>
              <p className="text-muted-foreground">
                Sign in to manage the database and content.
              </p>
            </div>

            <Card className="border-border/50 shadow-lg backdrop-blur-sm bg-card/95">
              <CardHeader className="space-y-1 pb-6">
                <CardTitle className="text-xl">Sign In</CardTitle>
                <CardDescription>
                  Enter your email and password to access your account
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                  
                  {authError && (
                    <Alert variant="destructive" className="mb-6">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{authError}</AlertDescription>
                    </Alert>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input 
                      id="email" 
                      type="email" 
                      placeholder="admin@phycodatabase.com"
                      className={`bg-background ${errors.email ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                      {...register('email', { 
                        required: 'Email is required',
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: 'Invalid email address'
                        }
                      })}
                      disabled={isLoading}
                    />
                    {errors.email && (
                      <p className="text-sm text-destructive font-medium mt-1">{errors.email.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password">Password</Label>
                      <Link 
                        to="/forgot-password" 
                        className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                      >
                        Forgot password?
                      </Link>
                    </div>
                    <Input 
                      id="password" 
                      type="password" 
                      placeholder="••••••••"
                      className={`bg-background ${errors.password ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                      {...register('password', { 
                        required: 'Password is required',
                        minLength: {
                          value: 8,
                          message: 'Password must be at least 8 characters'
                        }
                      })}
                      disabled={isLoading}
                    />
                    {errors.password && (
                      <p className="text-sm text-destructive font-medium mt-1">{errors.password.message}</p>
                    )}
                  </div>

                  <div className="flex items-center space-x-2 pt-2">
                    <Checkbox 
                      id="remember" 
                      {...register('remember')}
                      disabled={isLoading}
                    />
                    <Label 
                      htmlFor="remember" 
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      Remember me for 30 days
                    </Label>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full mt-6 h-11 text-base font-medium" 
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      <>
                        Sign In
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
              <CardFooter className="flex flex-col border-t border-border/50 pt-6 pb-6">
                <div className="text-center text-sm text-muted-foreground">
                  Don't have an account?{' '}
                  <Link to="/register" className="font-semibold text-primary hover:text-primary/80 transition-colors">
                    Contact Administrator
                  </Link>
                </div>
              </CardFooter>
            </Card>
            
            <div className="mt-8 text-center">
              <Link to="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors inline-flex items-center">
                <ArrowRight className="mr-2 h-4 w-4 rotate-180" />
                Back to Home
              </Link>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
}
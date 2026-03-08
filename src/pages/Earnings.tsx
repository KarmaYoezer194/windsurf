import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { StatCard } from '@/components/dashboard/StatCard';
import { paymentApi } from '@/lib/api';
import { Payment } from '@/types';
import { useToast } from '@/hooks/use-toast';
import {
  DollarSign,
  CheckCircle,
  Clock,
  TrendingUp,
  Briefcase,
  Calendar,
  Loader2,
  XCircle,
  RefreshCw,
} from 'lucide-react';

export default function Earnings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPayments = async () => {
    if (!user?.id) return;
    
    try {
      let data: Payment[] = [];
      if (user.role === 'worker') {
        data = await paymentApi.byWorker(user.id);
      } else if (user.role === 'provider') {
        data = await paymentApi.byProvider(user.id);
      }
      setPayments(data);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load payments',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [user?.id]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchPayments();
  };

  // Calculate earnings data
  const completedPayments = payments.filter((p) => p.status === 'completed');
  const pendingPayments = payments.filter((p) => p.status === 'pending');
  const failedPayments = payments.filter((p: Payment) => p.status === 'failed' as any);
  
  const totalEarnings = completedPayments.reduce((sum, p) => sum + p.amount, 0);
  const pendingAmount = pendingPayments.reduce((sum, p) => sum + p.amount, 0);

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'completed':
        return {
          label: 'Completed',
          color: 'bg-success/10 text-success border-success/20',
        };
      case 'pending':
        return {
          label: 'Pending',
          color: 'bg-warning/10 text-warning border-warning/20',
        };
      case 'failed':
        return {
          label: 'Failed',
          color: 'bg-destructive/10 text-destructive border-destructive/20',
        };
      case 'refunded':
        return {
          label: 'Refunded',
          color: 'bg-muted text-muted-foreground border-muted',
        };
      default:
        return {
          label: status,
          color: 'bg-muted text-muted-foreground',
        };
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Earnings Dashboard
          </h1>
          <p className="text-muted-foreground">
            Track your income and payment history
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <StatCard
            icon={<DollarSign className="h-6 w-6" />}
            title="Total Earnings"
            value={`$${totalEarnings.toLocaleString()}`}
            subtitle="All time earnings"
            variant="success"
          />
          <StatCard
            icon={<Clock className="h-6 w-6" />}
            title="Pending Payments"
            value={`$${pendingAmount.toLocaleString()}`}
            subtitle={`${pendingPayments.length} pending`}
            variant="warning"
          />
          <StatCard
            icon={<CheckCircle className="h-6 w-6" />}
            title="Completed"
            value={completedPayments.length}
            subtitle="Successful payments"
            variant="default"
          />
          <StatCard
            icon={<XCircle className="h-6 w-6" />}
            title="Failed"
            value={failedPayments.length}
            subtitle="Failed payments"
            variant="warning"
          />
        </div>

        {/* Earnings Summary */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Payments */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-success" />
                Recent Payments
              </CardTitle>
              <CardDescription>
                Your latest completed payments
              </CardDescription>
            </CardHeader>
            <CardContent>
              {completedPayments.length > 0 ? (
                <div className="space-y-4">
                  {completedPayments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border border-border"
                    >
                      <div className="space-y-1">
                        <p className="font-medium text-foreground">
                          {payment.jobTitle}
                        </p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-3.5 w-3.5" />
                          {payment.paidAt?.toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-success">
                          +${payment.amount}
                        </p>
                        <Badge variant="outline" className="text-success border-success/30">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Paid
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No payments yet</p>
                  <p className="text-sm text-muted-foreground">
                    Complete jobs to start earning
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pending Payments */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-warning" />
                Pending Payments
              </CardTitle>
              <CardDescription>
                Payments awaiting completion
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pendingPayments.length > 0 ? (
                <div className="space-y-4">
                  {pendingPayments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between p-4 rounded-lg bg-warning/5 border border-warning/20"
                    >
                      <div className="space-y-1">
                        <p className="font-medium text-foreground">
                          {payment.jobTitle}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Awaiting provider confirmation
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-foreground">
                          ${payment.amount}
                        </p>
                        <Badge variant="secondary" className="text-warning">
                          <Clock className="h-3 w-3 mr-1" />
                          Pending
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <CheckCircle className="h-12 w-12 text-success mx-auto mb-3" />
                  <p className="text-muted-foreground">All caught up!</p>
                  <p className="text-sm text-muted-foreground">
                    No pending payments
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Payment Status Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Payment Status Guide</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-success"></div>
                <div>
                  <p className="text-sm font-medium">Completed</p>
                  <p className="text-xs text-muted-foreground">Payment successful</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-warning"></div>
                <div>
                  <p className="text-sm font-medium">Pending</p>
                  <p className="text-xs text-muted-foreground">Awaiting payment</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-destructive"></div>
                <div>
                  <p className="text-sm font-medium">Failed</p>
                  <p className="text-xs text-muted-foreground">Payment failed</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-muted border"></div>
                <div>
                  <p className="text-sm font-medium">Refunded</p>
                  <p className="text-xs text-muted-foreground">Amount refunded</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

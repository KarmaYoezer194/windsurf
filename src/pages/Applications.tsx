import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RatingStars } from '@/components/ui/rating-stars';
import { RatingModal } from '@/components/rating/RatingModal';
import { applicationApi, jobApi, userApi, ratingApi } from '@/lib/api';
import { Application, Job, User } from '@/types';
import { useToast } from '@/hooks/use-toast';
import {
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Calendar,
  DollarSign,
  Star,
  UserIcon,
  Loader2,
  Trash2,
  AlertTriangle,
  MapPin,
  Briefcase,
  Mail,
  Phone,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function Applications() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [applications, setApplications] = useState<Application[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [workerDetails, setWorkerDetails] = useState<User | null>(null);
  const [workerDetailsOpen, setWorkerDetailsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [applicationToDelete, setApplicationToDelete] = useState<Application | null>(null);
  const [ratingModal, setRatingModal] = useState<{
    open: boolean;
    workerName: string;
    workerId: string;
    jobTitle: string;
    applicationId: string;
    jobId: string;
  } | null>(null);

  const isWorker = user?.role === 'worker';
  const isProvider = user?.role === 'provider';

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!user?.id) return;

        // Fetch applications based on role
        let apps: Application[] = [];
        if (isWorker) {
          apps = await applicationApi.byWorker(user.id);
        } else {
          // For providers, we need to fetch all applications and filter by their jobs
          // For now, fetch all jobs by provider and then applications for each job
          const providerJobs = await jobApi.provider(user.id);
          setJobs(providerJobs);
          
          // Fetch applications for each job
          const allApps: Application[] = [];
          for (const job of providerJobs) {
            const jobApps = await applicationApi.byJob(job.id);
            allApps.push(...jobApps);
          }
          apps = allApps;
        }
        setApplications(apps);
      } catch (error: any) {
        toast({
          title: 'Error',
          description: error.message || 'Failed to load applications',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.id, isWorker]);

  const statusConfig = {
    pending: {
      label: 'Pending',
      variant: 'secondary' as const,
      icon: Clock,
      color: 'text-muted-foreground',
    },
    accepted: {
      label: 'Accepted',
      variant: 'default' as const,
      icon: CheckCircle,
      color: 'text-success',
    },
    rejected: {
      label: 'Rejected',
      variant: 'destructive' as const,
      icon: XCircle,
      color: 'text-destructive',
    },
  };

  const handleAccept = async (applicationId: string) => {
    setProcessing(applicationId);
    try {
      await applicationApi.updateStatus(applicationId, 'accepted');
      
      // Update local state
      setApplications(prev => prev.map(app => 
        app.id === applicationId ? { ...app, status: 'accepted' } : app
      ));
      
      toast({
        title: 'Application Accepted',
        description: 'The worker has been notified.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to accept application',
        variant: 'destructive',
      });
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (applicationId: string) => {
    setProcessing(applicationId);
    try {
      await applicationApi.updateStatus(applicationId, 'rejected');
      
      // Update local state
      setApplications(prev => prev.map(app => 
        app.id === applicationId ? { ...app, status: 'rejected' } : app
      ));
      
      toast({
        title: 'Application Rejected',
        description: 'The worker has been notified.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to reject application',
        variant: 'destructive',
      });
    } finally {
      setProcessing(null);
    }
  };

  const handleViewWorkerDetails = async (workerId: string) => {
    try {
      const worker = await userApi.get(workerId);
      setWorkerDetails(worker);
      setWorkerDetailsOpen(true);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load worker details',
        variant: 'destructive',
      });
    }
  };

  const openDeleteDialog = (application: Application) => {
    setApplicationToDelete(application);
    setDeleteDialogOpen(true);
  };

  const handleDeleteApplication = async () => {
    if (!applicationToDelete) return;
    
    setDeleting(applicationToDelete.id);
    try {
      await applicationApi.delete(applicationToDelete.id);
      
      // Remove from local state
      setApplications(prev => prev.filter(a => a.id !== applicationToDelete.id));
      
      toast({
        title: 'Application Deleted',
        description: 'The application has been removed.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete application',
        variant: 'destructive',
      });
    } finally {
      setDeleting(null);
      setDeleteDialogOpen(false);
      setApplicationToDelete(null);
    }
  };

  const handleRatingSubmit = async (rating: number, comment: string) => {
    if (!ratingModal || !user?.id) return;
    
    try {
      await ratingApi.create({
        jobId: ratingModal.jobId,
        toUserId: ratingModal.workerId,
        fromUserId: user.id,
        rating,
        comment,
      });
      
      toast({
        title: 'Rating Submitted!',
        description: `You rated the worker ${rating} stars.`,
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to submit rating',
        variant: 'destructive',
      });
    }
    setRatingModal(null);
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
            {isWorker ? 'My Applications' : 'Job Applications'}
          </h1>
          <p className="text-muted-foreground">
            {isWorker
              ? 'Track the status of your job applications'
              : 'Review and manage worker applications'}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {applications.filter((a) => a.status === 'pending').length}
                  </p>
                  <p className="text-sm text-muted-foreground">Pending</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {applications.filter((a) => a.status === 'accepted').length}
                  </p>
                  <p className="text-sm text-muted-foreground">Accepted</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                  <XCircle className="h-5 w-5 text-destructive" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {applications.filter((a) => a.status === 'rejected').length}
                  </p>
                  <p className="text-sm text-muted-foreground">Rejected</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Applications List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              {isWorker ? 'Your Applications' : 'Received Applications'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {applications.length > 0 ? (
              <div className="space-y-4">
                {applications.map((application) => {
                  const job = jobs.find((j) => j.id === application.jobId);
                  const status = statusConfig[application.status];
                  const StatusIcon = status.icon;

                  return (
                    <div
                      key={application.id}
                      className="p-4 rounded-lg border border-border bg-card hover:shadow-soft transition-shadow"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        {/* Job Info */}
                        <div className="flex-1 space-y-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-semibold text-foreground">
                                {application.jobTitle}
                              </h3>
                              {isProvider && (
                                <div className="flex items-center gap-2 mt-1">
                                  <div className="h-6 w-6 rounded-full bg-secondary flex items-center justify-center">
                                    <UserIcon className="h-3.5 w-3.5 text-secondary-foreground" />
                                  </div>
                                  <span className="text-sm text-muted-foreground">
                                    {application.workerName}
                                  </span>
                                  {application.workerRating && (
                                    <RatingStars
                                      rating={application.workerRating}
                                      size="sm"
                                      showValue={true}
                                    />
                                  )}
                                </div>
                              )}
                            </div>
                            <Badge variant={status.variant} className="gap-1.5">
                              <StatusIcon className="h-3.5 w-3.5" />
                              {status.label}
                            </Badge>
                          </div>

                          {/* Application Details */}
                          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="h-4 w-4" />
                              Applied: {new Date(application.appliedAt).toLocaleDateString()}
                            </div>
                            {job && (
                              <div className="flex items-center gap-1.5">
                                <DollarSign className="h-4 w-4" />
                                ${job.payment}
                              </div>
                            )}
                          </div>

                          {/* Message */}
                          {application.message && (
                            <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md">
                              "{application.message}"
                            </p>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex flex-wrap gap-2">
                          {isProvider && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewWorkerDetails(application.workerId)}
                              className="gap-1.5"
                            >
                              <UserIcon className="h-4 w-4" />
                              Worker Details
                            </Button>
                          )}

                          {isProvider && application.status === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => handleAccept(application.id)}
                                disabled={processing === application.id}
                                className="bg-success hover:bg-success/90"
                              >
                                <CheckCircle className="h-4 w-4 mr-1.5" />
                                {processing === application.id ? 'Processing...' : 'Accept'}
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleReject(application.id)}
                                disabled={processing === application.id}
                              >
                                <XCircle className="h-4 w-4 mr-1.5" />
                                {processing === application.id ? 'Processing...' : 'Reject'}
                              </Button>
                            </>
                          )}

                          {isProvider && application.status === 'accepted' && job?.status === 'completed' && (
                            <Button
                              variant="accent"
                              size="sm"
                              onClick={() =>
                                setRatingModal({
                                  open: true,
                                  workerName: application.workerName,
                                  workerId: application.workerId,
                                  jobTitle: application.jobTitle,
                                  applicationId: application.id,
                                  jobId: job.id,
                                })
                              }
                              className="gap-1.5"
                            >
                              <Star className="h-4 w-4" />
                              Rate Worker
                            </Button>
                          )}

                          {isProvider && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openDeleteDialog(application)}
                              disabled={deleting === application.id}
                              className="gap-1.5 text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-4 w-4" />
                              {deleting === application.id ? 'Deleting...' : 'Delete'}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">
                  No Applications Yet
                </h3>
                <p className="text-muted-foreground mb-4">
                  {isWorker
                    ? "You haven't applied to any jobs yet."
                    : "You haven't received any applications yet."}
                </p>
                {isWorker && (
                  <Button asChild>
                    <Link to="/dashboard/jobs">Browse Jobs</Link>
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Rating Modal */}
      {ratingModal && (
        <RatingModal
          open={ratingModal.open}
          onOpenChange={(open) => !open && setRatingModal(null)}
          targetName={ratingModal.workerName}
          targetRole="worker"
          jobTitle={ratingModal.jobTitle}
          onSubmit={handleRatingSubmit}
        />
      )}

      {/* Worker Details Dialog */}
      <Dialog open={workerDetailsOpen} onOpenChange={setWorkerDetailsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserIcon className="h-5 w-5" />
              Worker Details
            </DialogTitle>
          </DialogHeader>
          
          {workerDetails && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <UserIcon className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-foreground">{workerDetails.name}</h3>
                  {workerDetails.rating && (
                    <RatingStars rating={workerDetails.rating} size="sm" showValue={true} />
                  )}
                </div>
              </div>

              <div className="space-y-3 text-sm">
                {workerDetails.email && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    <span>{workerDetails.email}</span>
                  </div>
                )}
                {workerDetails.phone && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    <span>{workerDetails.phone}</span>
                  </div>
                )}
                {workerDetails.location && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{workerDetails.location}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Briefcase className="h-4 w-4" />
                  <span>Worker</span>
                </div>
              </div>

              {workerDetails.bio && (
                <div className="pt-4 border-t border-border">
                  <h4 className="font-medium text-sm mb-2">About</h4>
                  <p className="text-sm text-muted-foreground">{workerDetails.bio}</p>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button onClick={() => setWorkerDetailsOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Delete Application
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this application? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          
          {applicationToDelete && (
            <div className="py-4 bg-muted/50 rounded-lg p-4">
              <p className="font-medium text-foreground">{applicationToDelete.jobTitle}</p>
              <p className="text-sm text-muted-foreground">Applicant: {applicationToDelete.workerName}</p>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={deleting === applicationToDelete?.id}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteApplication}
              disabled={deleting === applicationToDelete?.id}
              className="gap-1.5"
            >
              {deleting === applicationToDelete?.id ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  Yes, Delete
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

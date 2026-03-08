import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import {
  HelpCircle,
  MessageCircle,
  Mail,
  Phone,
  Bug,
  FileQuestion,
  User,
  Briefcase,
  DollarSign,
  Shield,
} from 'lucide-react';

export default function Help() {
  const faqs = [
    {
      question: 'How do I post a job?',
      answer: 'As a job provider, go to the "Post Job" page from your dashboard. Fill in the job title, description, category, payment amount, deadline, and location. You can also upload an image to help workers understand the job better.',
      icon: Briefcase,
    },
    {
      question: 'How do I apply for a job?',
      answer: 'As a worker, browse available jobs in the "Browse Jobs" section. Click on a job to view details, then click the "Apply Now" button. You can include a message to the job provider explaining why you are a good fit.',
      icon: User,
    },
    {
      question: 'How does payment work?',
      answer: 'When a job is completed, the provider can process payment through the system. Workers receive payments in their account. Payment statuses are tracked: Pending (awaiting payment), Completed (payment successful), Failed (payment error), or Refunded.',
      icon: DollarSign,
    },
    {
      question: 'Can I delete a job I posted?',
      answer: 'Yes, go to "My Jobs" page and click the Delete button next to the job you want to remove. You will be asked to confirm before the job is permanently deleted.',
      icon: FileQuestion,
    },
    {
      question: 'How do I rate a worker?',
      answer: 'After a job is completed and a worker has been assigned, providers can rate workers from the Applications page. Click "Rate Worker" and provide a star rating and optional comment.',
      icon: Star,
    },
    {
      question: 'Is my data secure?',
      answer: 'Yes, we use secure authentication and your personal information is protected. Only necessary information is shared between workers and providers.',
      icon: Shield,
    },
  ];

  const troubleshooting = [
    {
      problem: 'Cannot log in',
      solution: 'Check that your email and password are correct. If you forgot your password, contact support. Ensure your account has been verified.',
    },
    {
      problem: 'Job not posting',
      solution: 'Make sure all required fields are filled: title, description, category, payment amount, deadline, and location. Check that your image is under 5MB if uploading one.',
    },
    {
      problem: 'Cannot apply for a job',
      solution: 'Ensure you are logged in as a worker, not a provider. Check that you have not already applied to this job - the button will show "Applied" if you have.',
    },
    {
      problem: 'Payment not processing',
      solution: 'Verify that the job status is "completed" before attempting payment. Check your payment method details. If the issue persists, contact support.',
    },
    {
      problem: 'Page not loading',
      solution: 'Clear your browser cache and refresh the page. Try using a different browser. Check your internet connection.',
    },
    {
      problem: 'Image not uploading',
      solution: 'Ensure the image file is under 5MB. Supported formats include JPG, PNG, and GIF. Try copying and pasting the image instead of using the file picker.',
    },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <HelpCircle className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Help Center</h1>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Find answers to common questions and get help with issues you may encounter while using the platform.
          </p>
        </div>

        {/* Quick Contact */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6 text-center">
              <Mail className="h-6 w-6 mx-auto mb-2 text-primary" />
              <h3 className="font-medium mb-1">Email Support</h3>
              <p className="text-sm text-muted-foreground mb-3">support@jobboard.com</p>
              <Button variant="outline" size="sm" className="w-full">
                Send Email
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <Phone className="h-6 w-6 mx-auto mb-2 text-primary" />
              <h3 className="font-medium mb-1">Phone Support</h3>
              <p className="text-sm text-muted-foreground mb-3">+1 (555) 123-4567</p>
              <Button variant="outline" size="sm" className="w-full">
                Call Now
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <MessageCircle className="h-6 w-6 mx-auto mb-2 text-primary" />
              <h3 className="font-medium mb-1">Live Chat</h3>
              <p className="text-sm text-muted-foreground mb-3">Mon-Fri, 9AM-5PM</p>
              <Button variant="outline" size="sm" className="w-full">
                Start Chat
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* FAQs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileQuestion className="h-5 w-5" />
              Frequently Asked Questions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq, index) => (
                <AccordionItem key={index} value={`faq-${index}`}>
                  <AccordionTrigger className="text-left">
                    <div className="flex items-center gap-2">
                      <faq.icon className="h-4 w-4 text-muted-foreground" />
                      {faq.question}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground pl-6">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        {/* Troubleshooting */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bug className="h-5 w-5" />
              Troubleshooting
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {troubleshooting.map((item, index) => (
                <AccordionItem key={index} value={`trouble-${index}`}>
                  <AccordionTrigger className="text-left text-destructive">
                    {item.problem}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    <strong>Solution:</strong> {item.solution}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        {/* Report Issue */}
        <Card className="bg-muted/50">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-lg">Still having issues?</h3>
                <p className="text-muted-foreground">
                  Report a bug and our team will investigate and get back to you.
                </p>
              </div>
              <Button className="gap-2">
                <Bug className="h-4 w-4" />
                Report a Bug
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

// Star icon component for rating FAQ
function Star({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

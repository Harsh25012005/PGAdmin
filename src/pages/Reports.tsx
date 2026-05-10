
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, Download, TrendingUp, Users, IndianRupee, Home } from 'lucide-react';

const Reports = () => {
  const reports = [
    {
      title: 'Monthly Revenue Report',
      description: 'Detailed revenue breakdown by PG and room type',
      icon: IndianRupee,
      period: 'January 2024',
      value: '₹2,85,000'
    },
    {
      title: 'Occupancy Analytics',
      description: 'Room occupancy rates and trends',
      icon: Home,
      period: 'Last 3 months',
      value: '85%'
    },
    {
      title: 'Tenant Demographics',
      description: 'Tenant statistics and demographics data',
      icon: Users,
      period: 'Current',
      value: '68 tenants'
    },
    {
      title: 'Performance Metrics',
      description: 'Overall PG performance and KPIs',
      icon: TrendingUp,
      period: 'Last quarter',
      value: '92% satisfaction'
    }
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Reports & Analytics</h1>
          <p className="text-muted-foreground">Generate and download detailed reports</p>
        </div>
        <Button>
          <BarChart3 className="h-4 w-4 mr-2" />
          Custom Report
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border">
          <CardContent className="p-4">
            <div className="text-2xl font-bold">₹3,45,000</div>
            <p className="text-sm text-muted-foreground">Total Revenue (YTD)</p>
          </CardContent>
        </Card>
        <Card className="border">
          <CardContent className="p-4">
            <div className="text-2xl font-bold">68</div>
            <p className="text-sm text-muted-foreground">Active Tenants</p>
          </CardContent>
        </Card>
        <Card className="border">
          <CardContent className="p-4">
            <div className="text-2xl font-bold">85%</div>
            <p className="text-sm text-muted-foreground">Avg Occupancy</p>
          </CardContent>
        </Card>
        <Card className="border">
          <CardContent className="p-4">
            <div className="text-2xl font-bold">4.2</div>
            <p className="text-sm text-muted-foreground">Avg Rating</p>
          </CardContent>
        </Card>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map((report, index) => (
          <Card key={index} className="border">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 border">
                  <report.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-lg">{report.title}</CardTitle>
                  <CardDescription>{report.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center mb-4">
                <div>
                  <div className="text-2xl font-bold">{report.value}</div>
                  <p className="text-sm text-muted-foreground">{report.period}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button className="flex-1">
                  <Download className="h-4 w-4 mr-2" />
                  Download PDF
                </Button>
                <Button variant="outline" className="flex-1">
                  <Download className="h-4 w-4 mr-2" />
                  Export Excel
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <Card className="border">
        <CardHeader>
          <CardTitle>Recent Report Downloads</CardTitle>
          <CardDescription>Your recent report generation history</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {['Revenue Report - January 2024', 'Occupancy Analytics - Q4 2023', 'Tenant Demographics - December 2023'].map((item, index) => (
              <div key={index} className="flex justify-between items-center p-3 border">
                <div>
                  <p className="font-medium">{item}</p>
                  <p className="text-sm text-muted-foreground">Downloaded 2 days ago</p>
                </div>
                <Button size="sm" variant="outline">
                  <Download className="h-3 w-3 mr-1" />
                  Re-download
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Reports;

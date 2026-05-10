
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Settings as SettingsIcon, Save, Bell, IndianRupee, Clock } from 'lucide-react';

const Settings = () => {
  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-muted-foreground">Manage your PG management system preferences</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General Settings */}
        <Card className="border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <SettingsIcon className="h-5 w-5" />
              General Settings
            </CardTitle>
            <CardDescription>Basic configuration for your PG management</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>PG Name</Label>
              <Input defaultValue="Sunrise PG" />
            </div>
            
            <div className="space-y-2">
              <Label>Owner Name</Label>
              <Input defaultValue="Admin User" />
            </div>
            
            <div className="space-y-2">
              <Label>Contact Number</Label>
              <Input defaultValue="+91 98765 43210" />
            </div>
            
            <div className="space-y-2">
              <Label>Email Address</Label>
              <Input defaultValue="admin@pgmanager.com" />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div>
                <Label>Email Notifications</Label>
                <p className="text-sm text-muted-foreground">Receive email alerts</p>
              </div>
              <Switch defaultChecked />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>SMS Notifications</Label>
                <p className="text-sm text-muted-foreground">Receive SMS alerts</p>
              </div>
              <Switch defaultChecked />
            </div>
          </CardContent>
        </Card>

        {/* Rent Settings */}
        <Card className="border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <IndianRupee className="h-5 w-5" />
              Rent Settings
            </CardTitle>
            <CardDescription>Configure rent collection preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Rent Due Date</Label>
              <select className="w-full p-2 border border-input bg-background">
                <option>5th of every month</option>
                <option>1st of every month</option>
                <option>10th of every month</option>
                <option>15th of every month</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <Label>Late Fee Amount</Label>
              <Input defaultValue="500" type="number" />
            </div>
            
            <div className="space-y-2">
              <Label>Late Fee Grace Period (days)</Label>
              <Input defaultValue="3" type="number" />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div>
                <Label>Auto Rent Reminders</Label>
                <p className="text-sm text-muted-foreground">Send automatic reminders</p>
              </div>
              <Switch defaultChecked />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Late Fee Auto Apply</Label>
                <p className="text-sm text-muted-foreground">Automatically add late fees</p>
              </div>
              <Switch />
            </div>
          </CardContent>
        </Card>

        {/* Meal Settings */}
        <Card className="border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Meal Settings
            </CardTitle>
            <CardDescription>Configure meal timing and preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Breakfast Time</Label>
              <Input defaultValue="07:30" type="time" />
            </div>
            
            <div className="space-y-2">
              <Label>Lunch Time</Label>
              <Input defaultValue="12:30" type="time" />
            </div>
            
            <div className="space-y-2">
              <Label>Dinner Time</Label>
              <Input defaultValue="19:30" type="time" />
            </div>
            
            <div className="space-y-2">
              <Label>Meal Cut-off Time (hours before)</Label>
              <Input defaultValue="2" type="number" />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div>
                <Label>Meal Opt-out Allowed</Label>
                <p className="text-sm text-muted-foreground">Allow tenants to skip meals</p>
              </div>
              <Switch defaultChecked />
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card className="border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notification Preferences
            </CardTitle>
            <CardDescription>Configure how and when to send notifications</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>SMS Provider</Label>
              <select className="w-full p-2 border border-input bg-background">
                <option>Twilio</option>
                <option>MSG91</option>
                <option>TextLocal</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <Label>Email Provider</Label>
              <select className="w-full p-2 border border-input bg-background">
                <option>Gmail SMTP</option>
                <option>SendGrid</option>
                <option>AWS SES</option>
              </select>
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div>
                <Label>Rent Reminders</Label>
                <p className="text-sm text-muted-foreground">Send rent due reminders</p>
              </div>
              <Switch defaultChecked />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Complaint Updates</Label>
                <p className="text-sm text-muted-foreground">Notify on complaint status changes</p>
              </div>
              <Switch defaultChecked />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Maintenance Alerts</Label>
                <p className="text-sm text-muted-foreground">Send maintenance notifications</p>
              </div>
              <Switch defaultChecked />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button size="lg">
          <Save className="h-4 w-4 mr-2" />
          Save All Settings
        </Button>
      </div>
    </div>
  );
};

export default Settings;

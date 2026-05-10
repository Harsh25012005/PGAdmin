import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  UtensilsCrossed,
  Users,
  Calendar,
  Clock,
  Coffee,
  Utensils,
  Moon,
} from "lucide-react";

const Meals = () => {
  const [mealData] = useState([
    {
      id: 1,
      tenant: "Alex Kumar",
      room: "A101",
      date: "2024-07-16",
      breakfast: true,
      lunch: true,
      dinner: true,
      allDay: false,
    },
    {
      id: 2,
      tenant: "Priya Sharma",
      room: "A102",
      date: "2024-07-16",
      breakfast: true,
      lunch: false,
      dinner: true,
      allDay: false,
    },
    {
      id: 3,
      tenant: "Rahul Patel",
      room: "B201",
      date: "2024-07-16",
      breakfast: false,
      lunch: true,
      dinner: true,
      allDay: false,
    },
    {
      id: 4,
      tenant: "Sneha Gupta",
      room: "B202",
      date: "2024-07-16",
      breakfast: true,
      lunch: true,
      dinner: false,
      allDay: true,
    },
    {
      id: 5,
      tenant: "Vikram Singh",
      room: "C301",
      date: "2024-07-16",
      breakfast: true,
      lunch: true,
      dinner: true,
      allDay: false,
    },
    {
      id: 6,
      tenant: "Alex Kumar",
      room: "A101",
      date: "2024-07-15",
      breakfast: true,
      lunch: false,
      dinner: true,
      allDay: false,
    },
    {
      id: 7,
      tenant: "Priya Sharma",
      room: "A102",
      date: "2024-07-15",
      breakfast: false,
      lunch: true,
      dinner: true,
      allDay: false,
    },
    {
      id: 8,
      tenant: "Rahul Patel",
      room: "B201",
      date: "2024-07-15",
      breakfast: true,
      lunch: true,
      dinner: false,
      allDay: false,
    },
    {
      id: 9,
      tenant: "Sneha Gupta",
      room: "B202",
      date: "2024-07-15",
      breakfast: true,
      lunch: true,
      dinner: true,
      allDay: false,
    },
    {
      id: 10,
      tenant: "Vikram Singh",
      room: "C301",
      date: "2024-07-15",
      breakfast: false,
      lunch: true,
      dinner: true,
      allDay: false,
    },
    {
      id: 11,
      tenant: "Alex Kumar",
      room: "A101",
      date: "2024-07-14",
      breakfast: true,
      lunch: true,
      dinner: false,
      allDay: false,
    },
    {
      id: 12,
      tenant: "Priya Sharma",
      room: "A102",
      date: "2024-07-14",
      breakfast: true,
      lunch: false,
      dinner: true,
      allDay: false,
    },
    {
      id: 13,
      tenant: "Rahul Patel",
      room: "B201",
      date: "2024-07-14",
      breakfast: false,
      lunch: true,
      dinner: true,
      allDay: false,
    },
    {
      id: 14,
      tenant: "Sneha Gupta",
      room: "B202",
      date: "2024-07-14",
      breakfast: true,
      lunch: true,
      dinner: true,
      allDay: true,
    },
    {
      id: 15,
      tenant: "Vikram Singh",
      room: "C301",
      date: "2024-07-14",
      breakfast: true,
      lunch: true,
      dinner: false,
      allDay: false,
    },
    {
      id: 16,
      tenant: "Alex Kumar",
      room: "A101",
      date: "2024-07-13",
      breakfast: false,
      lunch: true,
      dinner: true,
      allDay: false,
    },
    {
      id: 17,
      tenant: "Priya Sharma",
      room: "A102",
      date: "2024-07-13",
      breakfast: true,
      lunch: true,
      dinner: false,
      allDay: false,
    },
    {
      id: 18,
      tenant: "Rahul Patel",
      room: "B201",
      date: "2024-07-13",
      breakfast: true,
      lunch: false,
      dinner: true,
      allDay: false,
    },
    {
      id: 19,
      tenant: "Sneha Gupta",
      room: "B202",
      date: "2024-07-13",
      breakfast: true,
      lunch: true,
      dinner: true,
      allDay: false,
    },
    {
      id: 20,
      tenant: "Vikram Singh",
      room: "C301",
      date: "2024-07-13",
      breakfast: false,
      lunch: true,
      dinner: true,
      allDay: false,
    },
    {
      id: 21,
      tenant: "Alex Kumar",
      room: "A101",
      date: "2024-07-12",
      breakfast: true,
      lunch: false,
      dinner: false,
      allDay: false,
    },
    {
      id: 22,
      tenant: "Priya Sharma",
      room: "A102",
      date: "2024-07-12",
      breakfast: true,
      lunch: true,
      dinner: true,
      allDay: false,
    },
    {
      id: 23,
      tenant: "Rahul Patel",
      room: "B201",
      date: "2024-07-12",
      breakfast: false,
      lunch: true,
      dinner: true,
      allDay: false,
    },
    {
      id: 24,
      tenant: "Sneha Gupta",
      room: "B202",
      date: "2024-07-12",
      breakfast: true,
      lunch: true,
      dinner: false,
      allDay: true,
    },
    {
      id: 25,
      tenant: "Vikram Singh",
      room: "C301",
      date: "2024-07-12",
      breakfast: true,
      lunch: true,
      dinner: true,
      allDay: false,
    },
    {
      id: 26,
      tenant: "Alex Kumar",
      room: "A101",
      date: "2024-07-11",
      breakfast: true,
      lunch: true,
      dinner: true,
      allDay: false,
    },
    {
      id: 27,
      tenant: "Priya Sharma",
      room: "A102",
      date: "2024-07-11",
      breakfast: false,
      lunch: false,
      dinner: true,
      allDay: false,
    },
    {
      id: 28,
      tenant: "Rahul Patel",
      room: "B201",
      date: "2024-07-11",
      breakfast: true,
      lunch: true,
      dinner: false,
      allDay: false,
    },
    {
      id: 29,
      tenant: "Sneha Gupta",
      room: "B202",
      date: "2024-07-11",
      breakfast: true,
      lunch: true,
      dinner: true,
      allDay: false,
    },
    {
      id: 30,
      tenant: "Vikram Singh",
      room: "C301",
      date: "2024-07-11",
      breakfast: false,
      lunch: true,
      dinner: true,
      allDay: false,
    },
    {
      id: 31,
      tenant: "Alex Kumar",
      room: "A101",
      date: "2024-07-10",
      breakfast: true,
      lunch: false,
      dinner: true,
      allDay: false,
    },
    {
      id: 32,
      tenant: "Priya Sharma",
      room: "A102",
      date: "2024-07-10",
      breakfast: true,
      lunch: true,
      dinner: false,
      allDay: false,
    },
    {
      id: 33,
      tenant: "Rahul Patel",
      room: "B201",
      date: "2024-07-10",
      breakfast: false,
      lunch: true,
      dinner: true,
      allDay: false,
    },
    {
      id: 34,
      tenant: "Sneha Gupta",
      room: "B202",
      date: "2024-07-10",
      breakfast: true,
      lunch: true,
      dinner: true,
      allDay: true,
    },
    {
      id: 35,
      tenant: "Vikram Singh",
      room: "C301",
      date: "2024-07-10",
      breakfast: true,
      lunch: false,
      dinner: false,
      allDay: false,
    },
  ]);

  const [menu] = useState({
    breakfast: "Aloo Paratha, Curd, Pickle, Masala Chai",
    lunch: "Jeera Rice, Rajma, Mixed Vegetable, Chapati, Papad",
    dinner: "Biryani, Raita, Chicken Curry, Naan",
    allDay: "Continental Buffet + Indian Snacks + Beverages",
  });

  const totalTenants = mealData.length;
  const breakfastCount = mealData.filter((m) => m.breakfast).length;
  const lunchCount = mealData.filter((m) => m.lunch).length;
  const dinnerCount = mealData.filter((m) => m.dinner).length;
  const allDayCount = mealData.filter((m) => m.allDay).length;

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Meal Management</h1>
          <p className="text-muted-foreground">
            Track meal attendance and manage menu
          </p>
        </div>
      </div>
      {/* Today's Menu */}
      <Card className="border p-4">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 pb-4">
            <Calendar className="h-5 w-5" />
            Today's Menu
            <CardDescription>16/07/24</CardDescription>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold flex items-center gap-2 mb-2">
              <Coffee className="h-4 w-4" />
              Breakfast (7:30 AM)
            </h3>
            <p className="text-sm text-muted-foreground">{menu.breakfast}</p>
          </div>
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold flex items-center gap-2 mb-2">
              <Utensils className="h-4 w-4" />
              Lunch (12:30 PM)
            </h3>
            <p className="text-sm text-muted-foreground">{menu.lunch}</p>
          </div>
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold flex items-center gap-2 mb-2">
              <Moon className="h-4 w-4" />
              Dinner (7:30 PM)
            </h3>
            <p className="text-sm text-muted-foreground">{menu.dinner}</p>
          </div>
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold flex items-center gap-2 mb-2">
              <Clock className="h-4 w-4" />
              All Day Meal
            </h3>
            <p className="text-sm text-muted-foreground">{menu.allDay}</p>
          </div>
        </CardContent>
      </Card>

      {/* Meal Attendance */}
      <Card className="border">
        <CardHeader className="p-4">
          <CardTitle>Last 7 Days Meal Attendance</CardTitle>
          <CardDescription>
            Track meal attendance for the past week
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Breakfast</TableHead>
                <TableHead>Lunch</TableHead>
                <TableHead>Dinner</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {/* Group meals by date and show totals */}
              {Object.entries(
                mealData.reduce((acc, meal) => {
                  if (!acc[meal.date]) {
                    acc[meal.date] = {
                      breakfast: 0,
                      lunch: 0,
                      dinner: 0,
                    };
                  }
                  if (meal.breakfast) acc[meal.date].breakfast++;
                  if (meal.lunch) acc[meal.date].lunch++;
                  if (meal.dinner) acc[meal.date].dinner++;
                  return acc;
                }, {})
              ).map(([date, counts]) => (
                <TableRow key={date}>
                  <TableCell className="font-medium">
                    {new Date(date).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "2-digit",
                    })}
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <p className="text-muted-foreground">{menu.breakfast}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <p className="text-muted-foreground">{menu.lunch}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <p className="text-muted-foreground">{menu.dinner}</p>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Meals;

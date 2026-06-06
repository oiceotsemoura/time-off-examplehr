'use client';

import { Box, Typography, Avatar, List, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { useState } from 'react';
import { EmployeeDashboard } from '@/features/Employee/EmployeeDashboard';
import { ManagerDashboard } from '@/features/Manager/ManagerDashboard';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import BeachAccessOutlinedIcon from '@mui/icons-material/BeachAccessOutlined';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';

type View = 'employee' | 'manager';

const DEMO_EMPLOYEE = { id: 'emp_001', name: 'Sofia Reyes', role: 'Product Design' };
const DEMO_MANAGER = { id: 'mgr_001', name: 'Sarah Williams', role: 'Engineering Manager' };

const NAV_ITEMS = [
  { label: 'Dashboard', icon: <DashboardOutlinedIcon sx={{ fontSize: 18 }} /> },
  { label: 'Time Off', icon: <BeachAccessOutlinedIcon sx={{ fontSize: 18 }} />, view: 'employee' as View },
  { label: 'Timesheets', icon: <AccessTimeOutlinedIcon sx={{ fontSize: 18 }} /> },
  { label: 'Schedule', icon: <CalendarTodayOutlinedIcon sx={{ fontSize: 18 }} /> },
  { label: 'Team', icon: <GroupOutlinedIcon sx={{ fontSize: 18 }} />, view: 'manager' as View },
  { label: 'Documents', icon: <FolderOutlinedIcon sx={{ fontSize: 18 }} /> },
];

export default function HomePage() {
  const [view, setView] = useState<View>('employee');
  const currentUser = view === 'employee' ? DEMO_EMPLOYEE : DEMO_MANAGER;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f8f8f6' }}>
      {/* Sidebar */}
      <Box
        sx={{
          width: 210,
          bgcolor: 'white',
          display: 'flex',
          flexDirection: 'column',
          borderRight: '1px solid #ebebeb',
          flexShrink: 0,
          position: 'sticky',
          top: 0,
          height: '100vh',
        }}
      >
        {/* Logo */}
        <Box sx={{ px: 2.5, py: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 30,
              height: 30,
              bgcolor: '#1a1a1a',
              borderRadius: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Typography sx={{ color: 'white', fontWeight: 700, fontSize: 13 }}>P</Typography>
          </Box>
          <Typography sx={{ fontWeight: 600, fontSize: 15, color: '#1a1a1a' }}>PeopleOS</Typography>
        </Box>

        {/* Nav */}
        <List sx={{ flex: 1, px: 1.5, pt: 0 }}>
          {NAV_ITEMS.map((item) => {
            const isActive =
              (item.view === 'employee' && view === 'employee') ||
              (item.view === 'manager' && view === 'manager');
            const isClickable = item.view !== undefined;
            return (
              <ListItemButton
                key={item.label}
                onClick={() => isClickable && setView(item.view!)}
                disableRipple={!isClickable}
                sx={{
                  borderRadius: 1.5,
                  mb: 0.5,
                  py: 0.9,
                  px: 1.5,
                  bgcolor: isActive ? '#f0f0ee' : 'transparent',
                  cursor: isClickable ? 'pointer' : 'default',
                  '&:hover': { bgcolor: isClickable ? '#f0f0ee' : 'transparent' },
                }}
              >
                <ListItemIcon sx={{ minWidth: 30, color: isActive ? '#1a1a1a' : '#aaa' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  slotProps={{
                    primary: {
                      sx: {
                        fontSize: 13.5,
                        fontWeight: isActive ? 600 : 400,
                        color: isActive ? '#1a1a1a' : '#888',
                      },
                    },
                  }}
                />
              </ListItemButton>
            );
          })}
        </List>

        {/* User */}
        <Box sx={{ px: 2, py: 2, borderTop: '1px solid #ebebeb', display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar sx={{ width: 30, height: 30, bgcolor: '#e0e0e0', color: '#555', fontSize: 12 }}>
            {currentUser.name.charAt(0)}
          </Avatar>
          <Box sx={{ overflow: 'hidden' }}>
            <Typography sx={{ fontSize: 13, fontWeight: 500, color: '#1a1a1a', lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {currentUser.name}
            </Typography>
            <Typography sx={{ fontSize: 11.5, color: '#999', lineHeight: 1.3 }}>
              {currentUser.role}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Main content */}
      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {view === 'employee' ? (
          <EmployeeDashboard
            employeeId={DEMO_EMPLOYEE.id}
            employeeName={DEMO_EMPLOYEE.name}
          />
        ) : (
          <ManagerDashboard
            managerId={DEMO_MANAGER.id}
            managerName={DEMO_MANAGER.name}
          />
        )}
      </Box>
    </Box>
  );
}

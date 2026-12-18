import re

with open('src/layouts/TherapistLayout.jsx', 'r') as f:
    content = f.read()

old_return = """  return (
    <div className="min-h-screen bg-[#F6F6F4] flex selection:bg-[#EEEEEC] selection:text-[#202020]">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-[#DCDCDC] sticky top-0 h-screen">"""

new_return = """  
  const isOnboarding = window.location.pathname.includes('/therapist/onboarding');
  
  if (isOnboarding) {
    return <Outlet />;
  }
  
  return (
    <div className="min-h-screen bg-[#F6F6F4] flex selection:bg-[#EEEEEC] selection:text-[#202020]">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-[#DCDCDC] sticky top-0 h-screen">"""

content = content.replace(old_return, new_return)

with open('src/layouts/TherapistLayout.jsx', 'w') as f:
    f.write(content)

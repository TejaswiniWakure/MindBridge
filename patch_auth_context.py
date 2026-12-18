import re

with open('src/context/AuthContext.jsx', 'r') as f:
    content = f.read()

old_logic = """  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );"""

new_logic = """  const refreshUser = async () => {
    if (token) {
      try {
        const res = await authAPI.me();
        setUser(res.data.user);
      } catch (err) {
        console.error('Failed to refresh user', err);
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );"""

content = content.replace(old_logic, new_logic)

with open('src/context/AuthContext.jsx', 'w') as f:
    f.write(content)

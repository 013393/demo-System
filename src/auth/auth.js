import { ref } from 'vue'
const USERS_KEY = 'sale_mini_users'
const SESSION_KEY = 'sale_mini_user'
function getSavedUser() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
  } catch {
    return null
  }
}
export const currentUser = ref(getSavedUser())
export function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]')
  } catch {
    return []
  }
}
export function registerUser(userData) {
  const users = getUsers()
  const email = userData.email.trim().toLowerCase()

  if (users.some(user => user.email === email)) {
    return {
      success: false,
      message: 'Email already exists'
    }
  }
  const newUser = {
    id: Date.now(),
    name: userData.name.trim(),
    email,
    password: userData.password,
    role: 'Administrator'
  }
  users.push(newUser)
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
  return {
    success: true,
    message: 'Registration successful'
  }
}
export function loginUser(email, password) {
  const users = getUsers()
  const user = users.find(
    item =>
      item.email === email.trim().toLowerCase() &&
      item.password === password
  )
  if (!user) {
    return {
      success: false,
      message: 'Invalid email or password'
    }
  }
  const session = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  currentUser.value = session
  return {
    success: true,
    user: session
  }
}
export function logoutUser() {
  localStorage.removeItem(SESSION_KEY)
  currentUser.value = null
}

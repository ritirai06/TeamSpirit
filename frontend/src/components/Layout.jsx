import { Box, Flex, Text, VStack, HStack, Avatar, Divider, IconButton, useDisclosure, Drawer, DrawerOverlay, DrawerContent, DrawerCloseButton } from '@chakra-ui/react'
import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, FolderKanban, LogOut, Menu, Zap, Users } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
]

const ADMIN_NAV = [
  { to: '/members', label: 'Members', icon: Users },
]

function SidebarContent({ onClose }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <Flex direction="column" h="100%" bg="white" borderRight="1px solid" borderColor="gray.100">
      {/* Logo */}
      <HStack px={5} py={5} spacing={2.5}>
        <Flex w={7} h={7} bg="gray.900" borderRadius="md" align="center" justify="center">
          <Zap size={14} color="white" />
        </Flex>
        <Text fontWeight="700" fontSize="sm" letterSpacing="tight" color="gray.900">TeamSpirit</Text>
      </HStack>

      <Divider borderColor="gray.100" />

      {/* Nav */}
      <VStack spacing={0.5} px={3} pt={4} flex={1} align="stretch">
        <Text fontSize="10px" fontWeight="600" color="gray.400" px={2} pb={1} letterSpacing="wider" textTransform="uppercase">Menu</Text>
        {[...NAV, ...(user?.role === 'Admin' ? ADMIN_NAV : [])].map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} onClick={onClose} style={{ textDecoration: 'none' }}>
            {({ isActive }) => (
              <HStack
                px={3} py={2.5} borderRadius="md" spacing={3}
                bg={isActive ? 'gray.900' : 'transparent'}
                color={isActive ? 'white' : 'gray.500'}
                _hover={{ bg: isActive ? 'gray.900' : 'gray.50', color: isActive ? 'white' : 'gray.800' }}
                transition="all 0.15s"
                cursor="pointer"
              >
                <Icon size={16} strokeWidth={isActive ? 2.5 : 1.8} />
                <Text fontSize="sm" fontWeight={isActive ? '600' : '400'}>{label}</Text>
              </HStack>
            )}
          </NavLink>
        ))}
      </VStack>

      {/* User */}
      <Divider borderColor="gray.100" />
      <Box px={3} py={4}>
        <HStack px={2} py={2} borderRadius="md" spacing={3}>
          <Avatar size="xs" name={user?.name} bg="gray.200" color="gray.700" />
          <Box flex={1} minW={0}>
            <Text fontSize="xs" fontWeight="600" color="gray.800" noOfLines={1}>{user?.name}</Text>
            <Text fontSize="10px" color="gray.400">{user?.role}</Text>
          </Box>
          <IconButton
            icon={<LogOut size={14} />}
            size="xs"
            variant="ghost"
            color="gray.400"
            _hover={{ color: 'gray.700' }}
            aria-label="Logout"
            onClick={handleLogout}
          />
        </HStack>
      </Box>
    </Flex>
  )
}

export default function Layout({ children }) {
  const { isOpen, onOpen, onClose } = useDisclosure()
  const SIDEBAR_W = '220px'

  return (
    <Flex minH="100vh" bg="#eef0f3">
      {/* Desktop sidebar */}
      <Box w={SIDEBAR_W} flexShrink={0} display={{ base: 'none', md: 'block' }} position="fixed" top={0} left={0} h="100vh" zIndex={10}>
        <SidebarContent />
      </Box>

      {/* Mobile drawer */}
      <Drawer isOpen={isOpen} placement="left" onClose={onClose}>
        <DrawerOverlay />
        <DrawerContent maxW="220px">
          <DrawerCloseButton />
          <SidebarContent onClose={onClose} />
        </DrawerContent>
      </Drawer>

      {/* Main */}
      <Box flex={1} ml={{ base: 0, md: SIDEBAR_W }}>
        {/* Mobile topbar */}
        <Flex display={{ base: 'flex', md: 'none' }} align="center" px={4} h={14} bg="white" borderBottom="1px solid" borderColor="gray.100">
          <IconButton icon={<Menu size={18} />} variant="ghost" onClick={onOpen} aria-label="Menu" />
          <Text fontWeight="700" fontSize="sm" ml={2}>TeamSpirit</Text>
        </Flex>
        <Box p={{ base: 4, md: 8 }}>
          {children}
        </Box>
      </Box>
    </Flex>
  )
}

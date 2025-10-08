import { useState, useEffect } from 'react'
import hiveApi from '../services/hiveApi'

interface TeamMember {
  username: string
  displayName: string
  role: string
  avatar: string
  bio: string
  isLoading: boolean
}

export default function Team() {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([
    {
      username: 'joseamenac',
      displayName: 'joseamenac',
      role: 'Lead Developer',
      avatar: '',
      bio: 'Loading profile from Hive blockchain...',
      isLoading: true
    },
    {
      username: 'meno',
      displayName: 'meno',
      role: 'Project Lead',
      avatar: '',
      bio: 'Loading profile from Hive blockchain...',
      isLoading: true
    },
    {
      username: 'ankapolo',
      displayName: 'ankapolo', 
      role: 'Community Manager',
      avatar: '',
      bio: 'Loading profile from Hive blockchain...',
      isLoading: true
    }
  ])

  useEffect(() => {
    // Fetch profiles for all team members using centralized API service
    const fetchAllProfiles = async () => {
      const updatedMembers = await Promise.all(
        teamMembers.map(async (member) => {
          try {
            console.log(`🔍 Fetching profile for @${member.username}`)
            const profile = await hiveApi.getProfile(member.username)
            
            return {
              ...member,
              displayName: profile.displayName,
              avatar: profile.avatar,
              bio: profile.bio,
              isLoading: false
            }
          } catch (error) {
            console.error(`❌ Failed to fetch profile for @${member.username}:`, error)
            
            // Fallback with basic info
            return {
              ...member,
              displayName: member.username,
              avatar: `https://images.hive.blog/u/${member.username}/avatar`,
              bio: 'Hive blockchain developer and contributor',
              isLoading: false
            }
          }
        })
      )
      
      setTeamMembers(updatedMembers)
    }

    fetchAllProfiles()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section id="team" className="py-20 px-4 sm:px-6 lg:px-8 bg-twitter-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-twitter-black mb-4">
            Meet the Team
          </h2>
          <p className="text-xl text-twitter-dark-gray max-w-2xl mx-auto">
            The passionate developers and creators building Snapie
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {teamMembers.map((member, index) => (
            <div key={index} className="bg-white rounded-xl p-8 text-center hover:shadow-lg transition-shadow duration-200">
              {member.isLoading ? (
                <div className="w-24 h-24 rounded-full mx-auto mb-4 bg-twitter-extra-light-gray animate-pulse" />
              ) : (
                <img 
                  src={member.avatar} 
                  alt={member.displayName}
                  className="w-24 h-24 rounded-full mx-auto mb-4 bg-twitter-extra-light-gray object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement
                    target.src = `https://images.hive.blog/u/${member.username}/avatar`
                  }}
                />
              )}
              <h3 className="text-xl font-semibold text-twitter-black mb-2">
                {member.isLoading ? (
                  <div className="h-6 bg-twitter-extra-light-gray animate-pulse rounded w-32 mx-auto" />
                ) : (
                  <a 
                    href={`https://peakd.com/@${member.username}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-twitter-blue transition-colors"
                  >
                    @{member.displayName}
                  </a>
                )}
              </h3>
              <p className="text-twitter-blue font-medium mb-4">{member.role}</p>
              <div className="text-twitter-dark-gray">
                {member.isLoading ? (
                  <div className="space-y-2">
                    <div className="h-4 bg-twitter-extra-light-gray animate-pulse rounded" />
                    <div className="h-4 bg-twitter-extra-light-gray animate-pulse rounded w-3/4 mx-auto" />
                  </div>
                ) : (
                  <p>{member.bio}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <h3 className="text-2xl font-bold text-twitter-black mb-4">Join Our Team</h3>
          <p className="text-twitter-dark-gray mb-6 max-w-2xl mx-auto">
            We're always looking for talented individuals who share our vision for decentralized social media.
          </p>
          <a 
            href="#" 
            className="inline-flex items-center bg-twitter-blue hover:bg-twitter-dark-blue text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
          >
            View Open Positions
          </a>
        </div>
      </div>
    </section>
  )
}
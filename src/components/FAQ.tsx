import { useState } from 'react'

interface FAQItem {
  question: string
  answer: string
}

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const faqs: FAQItem[] = [
    {
      question: "What is Snapie?",
      answer: "Snapie is a decentralized social media app built on the Hive blockchain that allows you to share moments and earn cryptocurrency rewards for your content."
    },
    {
      question: "How do I earn rewards?",
      answer: "You earn Hive tokens when other users upvote your snaps. The more engagement your content receives, the more you can earn."
    },
    {
      question: "Is Hive Snaps free to use?",
      answer: "Yes! Hive Snaps is completely free to download and use. You can create an account and start posting without any fees."
    },
    {
      question: "What makes Hive different from other social media?",
      answer: "Hive is decentralized, meaning no single company controls your data or content. You truly own your posts, and you can earn real money from your social media activity."
    },
    {
      question: "How do I create a Hive account?",
      answer: "You can request an account through our faucet system on this website. We'll guide you through the process and help you get started."
    },
    {
      question: "Can I use my existing Hive account?",
      answer: "Absolutely! If you already have a Hive account from other apps like PeakD or Ecency, you can use it with Snapie."
    }
  ]

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  return (
    <section id="faq" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-twitter-black mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-xl text-twitter-dark-gray">
            Everything you need to know about Snapie
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div key={index} className="border border-twitter-extra-light-gray rounded-lg overflow-hidden">
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full text-left p-6 hover:bg-twitter-white transition-colors duration-200 focus:outline-none focus:bg-twitter-white"
              >
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-twitter-black pr-4">
                    {faq.question}
                  </h3>
                  <span className={`text-twitter-blue text-xl transition-transform duration-200 ${
                    openIndex === index ? 'rotate-180' : ''
                  }`}>
                    ↓
                  </span>
                </div>
              </button>
              {openIndex === index && (
                <div className="px-6 pb-6">
                  <p className="text-twitter-dark-gray leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <h3 className="text-xl font-semibold text-twitter-black mb-4">
            Still have questions?
          </h3>
          <p className="text-twitter-dark-gray mb-6">
            Join our community and get help from other Snapie users
          </p>
          <a 
            href="https://discord.gg/CgJP7t7nWy" 
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center text-twitter-blue hover:text-twitter-dark-blue font-semibold transition-colors duration-200"
          >
            Join our Discord →
          </a>
        </div>
      </div>
    </section>
  )
}
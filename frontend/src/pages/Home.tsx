import type React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Star, Users, Award } from "lucide-react";

const Home: React.FC = () => {
  return (
    <div className="bg-skifte-white">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-skifte-black mb-6">
              Welcome to
              <span className="block">Skifte Studio</span>
            </h1>
            <p className="text-xl text-skifte-gray-600 mb-8 max-w-3xl mx-auto">
              Step into a space where silence speaks style. Crafted for those
              who move with intention, SKIFTE offers refined pieces that embody
              elegance, simplicity, and quiet strength.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/join"
                className="inline-flex items-center px-8 py-3 bg-skifte-black text-skifte-white font-medium rounded-lg hover:bg-skifte-gray-800 transition-colors"
              >
                Join Us
                <ArrowRight className="ml-2" size={20} />
              </Link>
              <Link
                to="/store"
                className="inline-flex items-center px-8 py-3 border border-skifte-black text-skifte-black font-medium rounded-lg hover:bg-skifte-gray-50 transition-colors"
              >
                Explore Store
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-skifte-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-skifte-black mb-4">
              Why Choose Skifte Studio?
            </h2>
            <p className="text-lg text-skifte-gray-600 max-w-2xl mx-auto">
              We believe in simplicity, quality, and exceptional customer
              experience.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-skifte-black rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="text-skifte-white" size={24} />
              </div>
              <h3 className="text-xl font-semibold text-skifte-black mb-2">
                Quiet Precision
              </h3>
              <p className="text-skifte-gray-600">
                Every piece is thoughtfully crafted and meticulously chosen —
                where quality isn’t a feature, but a foundation.
              </p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-skifte-black rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="text-skifte-white" size={24} />
              </div>
              <h3 className="text-xl font-semibold text-skifte-black mb-2">
                Curated Circle
              </h3>
              <p className="text-skifte-gray-600">
                We don’t build crowds, we build community. Join a space reserved
                for those who seek meaning in design and movement in stillness.
              </p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-skifte-black rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="text-skifte-white" size={24} />
              </div>
              <h3 className="text-xl font-semibold text-skifte-black mb-2">
                Designed to Resonate
              </h3>
              <p className="text-skifte-gray-600">
                We follow trends — but never blindly. Every piece is filtered
                through our calm, refined lens to reflect you, not the noise.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-skifte-black mb-4">
            Ready to Join Our Community?
          </h2>
          <p className="text-lg text-skifte-gray-600 mb-8">
            Be part of the quiet shift. Get early access to curated drops and
            members-only privileges.
          </p>
          <Link
            to="/join"
            className="inline-flex items-center px-8 py-3 bg-skifte-black text-skifte-white font-medium rounded-lg hover:bg-skifte-gray-800 transition-colors"
          >
            Join Us Today
            <ArrowRight className="ml-2" size={20} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;

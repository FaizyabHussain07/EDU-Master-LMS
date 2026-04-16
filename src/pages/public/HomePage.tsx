import React from 'react';
import { Link } from 'react-router-dom';
import { 
  BookOpen, 
  Users, 
  Award, 
  ArrowRight, 
  Play, 
  Star,
  CheckCircle2,
  Globe,
  Zap,
  ShieldCheck,
  TrendingUp,
  Layers
} from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';

/**
 * @purpose Landing page for the LMS
 * @author EduMaster Architect
 */
export const HomePage = () => {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-white pt-24 pb-32 overflow-hidden">
        {/* Abstract Background Elements */}
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-[800px] h-[800px] bg-accent/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/4 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-3xl"></div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-10"
            >
              <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-accent text-[10px] font-black uppercase tracking-widest">
                <Zap className="h-4 w-4" />
                <span>The Future of Online Learning</span>
              </div>
              <h1 className="text-6xl lg:text-8xl font-black text-slate-900 tracking-tight leading-[0.9] uppercase">
                Master New <br />
                <span className="text-accent">Skills</span> with <br />
                EduMaster
              </h1>
              <p className="text-lg text-slate-500 max-w-lg leading-relaxed font-medium">
                Access high-quality courses from industry experts. Learn at your own pace, 
                track your progress in real-time, and earn certified credentials.
              </p>
              <div className="flex flex-wrap gap-5">
                <Link 
                  to={ROUTES.COURSES}
                  className="px-10 py-5 bg-accent text-white font-black rounded-2xl hover:bg-blue-600 transition-all shadow-2xl shadow-blue-100 flex items-center gap-3 group text-xs uppercase tracking-widest"
                >
                  Explore Courses
                  <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link 
                  to={ROUTES.ABOUT}
                  className="px-10 py-5 bg-white text-slate-900 font-black rounded-2xl hover:bg-slate-50 transition-all border border-slate-200 text-xs uppercase tracking-widest"
                >
                  How it Works
                </Link>
              </div>
              <div className="flex items-center gap-8 pt-6">
                <div className="flex -space-x-4">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="h-12 w-12 rounded-2xl border-4 border-white bg-slate-100 overflow-hidden shadow-sm">
                      <img src={`https://picsum.photos/seed/user${i}/100/100`} alt="User" referrerPolicy="no-referrer" />
                    </div>
                  ))}
                </div>
                <div className="space-y-1">
                  <p className="font-black text-slate-900 text-sm uppercase tracking-tight">10,000+ Students</p>
                  <div className="flex items-center gap-1 text-amber-400">
                    {[1,2,3,4,5].map(i => <Star key={i} className="h-3 w-3 fill-current" />)}
                    <span className="text-slate-400 text-[10px] font-bold ml-1 uppercase tracking-widest">(4.9/5 rating)</span>
                  </div>
                </div>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.2 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-accent/10 rounded-[40px] -rotate-6 translate-x-6 translate-y-6 blur-2xl"></div>
              <div className="relative bg-slate-900 rounded-[40px] overflow-hidden shadow-[0_50px_100px_-20px_rgba(15,23,42,0.25)] aspect-[4/3] group cursor-pointer border-8 border-white">
                <img 
                  src="https://picsum.photos/seed/learning/1200/900" 
                  alt="Learning" 
                  className="w-full h-full object-cover opacity-70 group-hover:scale-110 transition-transform duration-1000"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-slate-900/20 group-hover:bg-slate-900/0 transition-colors duration-500">
                  <div className="h-24 w-24 bg-white rounded-full flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform duration-500">
                    <Play className="h-10 w-10 text-accent fill-current ml-1" />
                  </div>
                </div>
                {/* Floating UI Elements */}
                <div className="absolute bottom-8 left-8 right-8 flex justify-between items-end">
                  <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-2xl border border-white/20">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-accent text-white flex items-center justify-center">
                        <TrendingUp className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Learners</p>
                        <p className="text-lg font-black text-slate-900 tracking-tight">2.4k+</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-2xl border border-white/20">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-success text-white flex items-center justify-center">
                        <Award className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Certificates</p>
                        <p className="text-lg font-black text-slate-900 tracking-tight">15k+</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-slate-50 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { icon: BookOpen, label: 'Courses', value: '500+' },
              { icon: Users, label: 'Instructors', value: '120+' },
              { icon: Globe, label: 'Countries', value: '45+' },
              { icon: Award, label: 'Certificates', value: '15k+' },
            ].map((stat, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -10 }}
                className="bg-white p-10 rounded-[32px] border border-slate-100 shadow-sm text-center space-y-4"
              >
                <div className="inline-flex p-4 rounded-2xl bg-blue-50 text-accent mb-2">
                  <stat.icon className="h-8 w-8" />
                </div>
                <h3 className="text-4xl font-black text-slate-900 tracking-tight">{stat.value}</h3>
                <p className="text-slate-400 font-black text-[10px] uppercase tracking-widest">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-32 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-24 space-y-6">
            <h2 className="text-5xl font-black text-slate-900 tracking-tight uppercase leading-none">
              Everything you need <br />
              <span className="text-accent">to succeed</span>
            </h2>
            <p className="text-lg text-slate-500 font-medium">
              Our platform is built with the latest technology to provide a seamless 
              and engaging learning experience for both students and teachers.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-16">
            {[
              {
                title: 'Real-time Progress',
                desc: 'Track your learning journey with live updates and interactive dashboards.',
                icon: Zap,
                color: 'blue'
              },
              {
                title: 'Expert Instructors',
                desc: 'Learn from industry leaders who bring real-world experience to every lesson.',
                icon: Users,
                color: 'indigo'
              },
              {
                title: 'Certified Learning',
                desc: 'Earn industry-recognized certificates upon completion of your courses.',
                icon: Award,
                color: 'emerald'
              }
            ].map((feature, i) => (
              <div key={i} className="space-y-8 group">
                <div className={cn(
                  "h-16 w-16 rounded-3xl flex items-center justify-center text-white shadow-2xl transition-transform duration-500 group-hover:rotate-12",
                  feature.color === 'blue' ? "bg-accent shadow-blue-200" :
                  feature.color === 'indigo' ? "bg-indigo-600 shadow-indigo-200" :
                  "bg-emerald-500 shadow-emerald-200"
                )}>
                  <feature.icon className="h-8 w-8" />
                </div>
                <div className="space-y-4">
                  <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">{feature.title}</h3>
                  <p className="text-slate-500 leading-relaxed font-medium">{feature.desc}</p>
                </div>
                <ul className="space-y-4 pt-4 border-t border-slate-50">
                  {['Interactive Quizzes', 'Video Lessons', 'PDF Resources'].map((item, j) => (
                    <li key={j} className="flex items-center gap-3 text-xs font-black text-slate-400 uppercase tracking-widest">
                      <CheckCircle2 className="h-4 w-4 text-success" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-slate-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-accent/10 blur-3xl rounded-full translate-y-1/2"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10 text-center space-y-10">
          <h2 className="text-5xl lg:text-7xl font-black text-white tracking-tight uppercase leading-none">
            Ready to start <br />
            <span className="text-accent">your journey?</span>
          </h2>
          <p className="text-blue-100/60 text-lg max-w-2xl mx-auto font-medium">
            Join thousands of students already learning on EduMaster. Get unlimited access to all courses for a single monthly price.
          </p>
          <div className="flex flex-wrap justify-center gap-6">
            <Link 
              to={ROUTES.SIGNUP}
              className="px-12 py-6 bg-accent text-white font-black rounded-2xl hover:bg-blue-600 transition-all shadow-2xl shadow-blue-900/20 text-xs uppercase tracking-widest"
            >
              Get Started for Free
            </Link>
            <Link 
              to={ROUTES.COURSES}
              className="px-12 py-6 bg-white/10 text-white font-black rounded-2xl hover:bg-white/20 transition-all border border-white/10 text-xs uppercase tracking-widest backdrop-blur-sm"
            >
              Browse Courses
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;

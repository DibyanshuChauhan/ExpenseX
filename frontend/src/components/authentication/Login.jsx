import React, { useState } from "react";
import { FiEye, FiEyeOff, FiArrowUpRight, FiLock, FiUser } from "react-icons/fi";
import ThemeToggle from "../shared/ThemeToggle";
import logo from "../../../public/logo.svg";

const Login = ({ onLogin, setShowSignup, setShowForgetPassword, showChangePassword, setShowChangePassword }) => {
    const [credentials, setCredentials] = useState({ username: "", password: "" });
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setCredentials((current) => ({ ...current, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onLogin(credentials.username, credentials.password);
    };

    return (
        <main className="auth-page min-h-screen flex items-center justify-center bg-[#f4f3ee] p-4 text-[#202a24] dark:bg-[#101512] sm:p-8">
            <div className="absolute top-5 right-5 z-20"><ThemeToggle /></div>
            <section className="auth-frame grid w-full max-w-5xl overflow-hidden rounded-2xl border border-[#deded7] bg-white shadow-[0_24px_70px_-38px_rgba(24,38,31,0.35)] dark:border-white/10 dark:bg-[#151a17] lg:grid-cols-[0.92fr_1.08fr]">
                <aside className="auth-brand relative flex min-h-[230px] flex-col justify-between overflow-hidden bg-[#183b31] p-7 text-[#f5f4ed] sm:p-10 lg:min-h-[600px]">
                    <div className="relative z-10 flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#d9e77a]">
                            <img src={logo} alt="" className="h-6 w-6 object-contain" />
                        </span>
                        <span className="text-sm font-semibold tracking-wide">ExpenseX</span>
                    </div>
                    <div className="relative z-10 mt-10 max-w-sm lg:mt-0">
                        <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#c4d4bd]">A clearer view of your money</p>
                        <h1 className="font-serif text-4xl leading-[1.08] tracking-tight sm:text-5xl">Good to have you back.</h1>
                        <p className="mt-5 max-w-xs text-sm leading-6 text-[#d0ddd4]">Pick up where you left off and keep your spending in perspective.</p>
                    </div>
                    <div className="relative z-10 mt-8 hidden items-center justify-between border-t border-white/20 pt-5 text-xs text-[#c4d4bd] lg:flex">
                        <span>Your finances, in good order.</span>
                        <span>01 / 02</span>
                    </div>
                    <div className="pointer-events-none absolute -bottom-28 -right-24 h-72 w-72 rounded-full border border-white/10" />
                    <div className="pointer-events-none absolute -bottom-20 -right-16 h-56 w-56 rounded-full border border-white/10" />
                </aside>

                <div className="flex items-center px-6 py-9 sm:px-12 sm:py-12 lg:px-16">
                    <div className="mx-auto w-full max-w-sm">
                        <p className="text-xs font-medium text-[#718078] dark:text-[#a1aaa4]">WELCOME BACK</p>
                        <h2 className="mt-2 font-serif text-3xl tracking-tight text-[#1e2823] dark:text-[#f3f4ef]">Sign in</h2>
                        <p className="mt-2 text-sm text-[#737b75] dark:text-[#a1aaa4]">Use your ExpenseX username and password.</p>

                        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                            <div>
                                <label htmlFor="login-username" className="mb-2 block text-sm font-medium text-[#303b35] dark:text-[#e3e8e3]">Username</label>
                                <div className="relative">
                                    <FiUser aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#87918a]" size={17} />
                                    <input id="login-username" type="text" name="username" autoComplete="username" value={credentials.username} onChange={handleChange} placeholder="Your username" className="auth-input w-full rounded-lg border border-[#d8ddd8] bg-white py-3 pl-10 pr-3 text-sm text-[#202a24] outline-none transition focus:border-[#47745e] focus:ring-2 focus:ring-[#47745e]/15 dark:border-white/15 dark:bg-[#1b211d] dark:text-white dark:placeholder:text-[#78827b]" required />
                                </div>
                            </div>
                            <div>
                                <div className="mb-2 flex items-center justify-between">
                                    <label htmlFor="login-password" className="text-sm font-medium text-[#303b35] dark:text-[#e3e8e3]">Password</label>
                                    <button type="button" onClick={() => setShowForgetPassword(true)} className="text-xs font-medium text-[#47745e] hover:text-[#294d3b] dark:text-[#b9cf78] dark:hover:text-[#d3e894]">Forgot password?</button>
                                </div>
                                <div className="relative">
                                    <FiLock aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#87918a]" size={17} />
                                    <input id="login-password" type={showPassword ? "text" : "password"} name="password" autoComplete="current-password" value={credentials.password} onChange={handleChange} placeholder="Your password" className="auth-input w-full rounded-lg border border-[#d8ddd8] bg-white py-3 pl-10 pr-11 text-sm text-[#202a24] outline-none transition focus:border-[#47745e] focus:ring-2 focus:ring-[#47745e]/15 dark:border-white/15 dark:bg-[#1b211d] dark:text-white dark:placeholder:text-[#78827b]" required />
                                    <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#78827b] hover:text-[#26372d] dark:hover:text-white">
                                        {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                                    </button>
                                </div>
                            </div>
                            <button type="submit" className="group flex w-full items-center justify-between rounded-lg bg-[#244b39] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#183b31] focus:outline-none focus:ring-2 focus:ring-[#47745e] focus:ring-offset-2 dark:focus:ring-offset-[#151a17]">
                                <span>Sign in</span><FiArrowUpRight size={18} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </button>
                        </form>

                        <div className="mt-7 border-t border-[#e8eae5] pt-5 text-sm dark:border-white/10">
                            <span className="text-[#737b75] dark:text-[#a1aaa4]">New to ExpenseX? </span>
                            <button type="button" onClick={() => setShowSignup(true)} className="font-semibold text-[#315c45] hover:underline dark:text-[#c9dc8b]">Create an account</button>
                        </div>
                        {showChangePassword && <div className="mt-3 text-sm"><button type="button" onClick={() => setShowChangePassword(true)} className="font-medium text-[#8b6a26] hover:underline dark:text-[#e3c67b]">Change password</button></div>}
                    </div>
                </div>
            </section>
        </main>
    );
};

export default Login;


import { NavLink } from "react-router-dom";
import React from 'react';
import { useLocation } from 'react-router-dom';

const ServiceConfigNav = () => {

    const location = useLocation();







    return (
        <>
            {/* Mobile Menu Toggle Button */}


            {/* Backdrop Overlay */}



            {/* Sidebar */}
            {/* Tabs scroll sideways on narrow screens instead of pushing past the edge */}
            <div className="flex flex-row gap-1 sm:gap-4 my-2 w-full py-4 border-zinc-200 overflow-x-auto whitespace-nowrap [&>a]:shrink-0">
                <NavLink
                    to="/service">
                    <p className={`items-left text-sm lg:text-md justify-start p-2 ${location.pathname === '/service' ? 'text-green-700 border-b-2  border-green-700' : 'text-zinc-700'}`}>
                        Profile
                    </p>
                </NavLink>
                <NavLink
                    to="/notifications-settings">
                    <p className={`items-left text-sm lg:text-md  justify-start p-2 ${location.pathname === '/notifications-settings' ? 'text-green-700 border-b-2  border-green-700' : 'text-zinc-700'}`}>
                        Notifications
                    </p>
                </NavLink>
                <NavLink
                    to="/helpandsupport">
                    <p className={`items-left text-sm lg:text-md  justify-start p-2  ${location.pathname === '/helpandsupport' ? 'text-green-700 border-b-2  border-green-700' : 'text-zinc-700'}`}>
                        Help & Support
                    </p>
                </NavLink>

                <NavLink
                    to="/subscription-settings">
                    <p className={`items-left text-sm lg:text-md  justify-start p-2  ${location.pathname === '/subscription-settings' ? 'text-green-700 border-b-2  border-green-700' : 'text-zinc-700'}`}>
                        Subscriptions
                    </p>
                </NavLink>
            </div>

        </>
    );
};

// SVG Components



export default ServiceConfigNav;
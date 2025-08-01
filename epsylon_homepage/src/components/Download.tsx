import React from "react";
import { useTranslation } from "react-i18next";

const Download = () => {
  const { t } = useTranslation();

  return (
    <section
      id="download"
      className="py-16 md:py-24 bg-teal-600 dark:bg-teal-800"
    >
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col md:flex-row items-center">
          <div className="md:w-1/2 mb-10 md:mb-0">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              {t("download.title")}
            </h2>
            <p className="text-lg text-teal-100 mb-8 leading-relaxed max-w-lg">
              {t("download.subtitle")}
            </p>
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
              <a
                href="#"
                className="flex items-center justify-center px-6 py-3 bg-white text-teal-800 font-medium rounded-lg shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1"
              >
                {t("download.appStore")}
              </a>
              <a
                href="#"
                className="flex items-center justify-center px-6 py-3 bg-white text-teal-800 font-medium rounded-lg shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1"
              >
                {t("download.googlePlay")}
              </a>
              <a
                href="https://app.mel.maximuss-dev.com"
                className="flex items-center justify-center px-6 py-3 bg-white text-teal-800 font-medium rounded-lg shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1"
              >
                {t("download.webAccess")}
              </a>
            </div>
          </div>
          <div className="md:w-1/2 flex justify-center">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-white/30 to-teal-300/30 rounded-2xl blur opacity-30"></div>
              <div className="relative bg-white/10 backdrop-blur-sm rounded-2xl shadow-xl overflow-hidden border border-teal-500/30">
                <div className="grid grid-cols-2 gap-4 p-6">
                  <div className="col-span-2">
                    <img
                      src="./public/galerie1.jpeg"
                      alt={t("download.alt1")}
                      className="w-full h-auto rounded-lg shadow-md"
                    />
                  </div>
                  
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Download;

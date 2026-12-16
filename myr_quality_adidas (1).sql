-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 16-12-2026 a las 19:31:49
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `myr_quality_adidas`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `aql`
--

CREATE TABLE `aql` (
  `id_aql` int(11) NOT NULL,
  `id_country` int(11) NOT NULL,
  `load_size` varchar(50) NOT NULL,
  `sample_size` int(60) NOT NULL,
  `accept` int(40) NOT NULL,
  `reject` int(40) NOT NULL,
  `level_3` tinyint(1) DEFAULT NULL,
  `status_aql` int(11) NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_by` int(11) NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `aql`
--

INSERT INTO `aql` (`id_aql`, `id_country`, `load_size`, `sample_size`, `accept`, `reject`, `level_3`, `status_aql`, `created_by`, `created_at`, `updated_by`, `updated_at`) VALUES
(1, 1, '1 - 280', 8, 0, 1, NULL, 1, 1, '2026-10-06 18:44:32', 1, '2026-10-06 18:44:32'),
(2, 1, '281 - 1200', 32, 1, 2, NULL, 1, 1, '2026-10-06 18:44:32', 1, '2026-10-06 18:44:32'),
(3, 1, '1201 - 3200', 50, 1, 2, NULL, 1, 1, '2026-10-06 18:44:32', 1, '2026-10-06 18:44:32'),
(4, 1, '3201 - 10000', 80, 2, 3, NULL, 1, 1, '2026-10-06 18:44:32', 1, '2026-10-06 18:44:32'),
(5, 1, '10001 - 35000', 125, 3, 4, NULL, 1, 1, '2026-10-06 18:44:32', 1, '2026-10-06 18:44:32'),
(6, 2, '2 - 8', 2, 0, 1, NULL, 1, 1, '2026-10-08 00:10:31', 1, '2026-10-08 00:10:31'),
(7, 2, '9 - 15', 3, 0, 1, NULL, 1, 1, '2026-10-08 00:10:31', 1, '2026-10-08 00:10:31'),
(8, 2, '16 - 25', 5, 0, 1, NULL, 1, 1, '2026-10-08 00:10:31', 1, '2026-10-08 00:10:31'),
(9, 2, '26 - 50 ', 8, 0, 1, NULL, 1, 1, '2026-10-08 00:10:31', 1, '2026-10-08 00:10:31'),
(10, 2, '51 - 90', 13, 0, 1, NULL, 1, 1, '2026-10-08 00:10:31', 1, '2026-10-08 00:10:31'),
(11, 2, '91 - 150 ', 20, 0, 1, NULL, 1, 1, '2026-10-08 00:10:31', 1, '2026-10-08 00:10:31'),
(12, 2, '151 - 280', 32, 0, 1, NULL, 1, 1, '2026-10-08 00:10:31', 1, '2026-10-08 00:10:31'),
(13, 2, '281 - 500', 50, 1, 2, NULL, 1, 1, '2026-10-08 00:10:31', 1, '2026-10-08 00:10:31'),
(14, 2, '501 - 1200', 80, 2, 3, NULL, 1, 1, '2026-10-08 00:10:31', 1, '2026-10-08 00:10:31'),
(15, 2, '1201 - 3200', 125, 3, 4, NULL, 1, 1, '2026-10-08 00:10:31', 1, '2026-10-08 00:10:31'),
(16, 2, '3201 - 10000', 200, 5, 6, NULL, 1, 1, '2026-10-08 00:10:31', 1, '2026-10-08 00:10:31'),
(17, 2, '10001 - 35000', 315, 7, 8, NULL, 1, 1, '2026-10-07 16:18:54', 1, '2026-10-08 00:10:31');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `aql_country`
--

CREATE TABLE `aql_country` (
  `id_country` int(11) NOT NULL,
  `country` varchar(40) NOT NULL,
  `status_co` int(11) NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_by` int(11) NOT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `aql_country`
--

INSERT INTO `aql_country` (`id_country`, `country`, `status_co`, `created_by`, `created_at`, `updated_by`, `updated_at`) VALUES
(1, 'México', 1, 1, '2026-10-05 16:09:48', 1, '2026-10-05 16:09:48'),
(2, 'Japón', 1, 1, '2026-10-05 16:09:48', 1, '2026-10-05 16:09:48');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `aql_def`
--

CREATE TABLE `aql_def` (
  `id_aql_def` int(11) NOT NULL,
  `id_def` int(11) NOT NULL,
  `id_ins_aql` int(50) NOT NULL,
  `img` varchar(100) NOT NULL,
  `status_ad` int(11) NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_by` int(11) NOT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `code_ctqs`
--

CREATE TABLE `code_ctqs` (
  `id_code_ctq` int(11) NOT NULL,
  `code_ctq` int(11) NOT NULL,
  `name_code` varchar(60) NOT NULL,
  `status_code` int(11) NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_by` int(11) NOT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `code_ctqs`
--

INSERT INTO `code_ctqs` (`id_code_ctq`, `code_ctq`, `name_code`, `status_code`, `created_by`, `created_at`, `updated_by`, `updated_at`) VALUES
(1, 11, 'Product Specific', 1, 1, '2026-10-07 16:39:46', 1, '2026-10-07 16:39:46'),
(2, 12, 'Market Specific', 1, 1, '2026-10-07 16:39:46', 1, '2026-10-07 16:39:46'),
(3, 13, 'Sports Associations', 1, 1, '2026-10-07 16:39:46', 1, '2026-10-07 16:39:46'),
(4, 14, 'Collaboration', 1, 1, '2026-10-07 16:39:46', 1, '2026-10-07 16:39:46'),
(5, 21, 'Physical', 1, 1, '2026-10-07 16:39:46', 1, '2026-10-07 16:39:46'),
(6, 22, 'Chemical', 1, 1, '2026-10-07 16:39:46', 1, '2026-10-07 16:39:46'),
(7, 23, 'Biological', 1, 1, '2026-10-07 16:39:46', 1, '2026-10-07 16:39:46'),
(8, 31, 'Product Functional Marketing Claims', 1, 1, '2026-10-07 16:39:46', 1, '2026-10-07 16:39:46'),
(9, 32, 'Product & Sports/Category Specific', 1, 1, '2026-10-07 16:39:46', 1, '2026-10-07 16:39:46'),
(10, 41, 'Use & Lifecycle', 1, 1, '2026-10-07 16:39:46', 1, '2026-10-07 16:39:46'),
(11, 42, 'Storage', 1, 1, '2026-10-07 16:39:46', 1, '2026-10-07 16:39:46'),
(12, 51, 'Visual Standard & Measurables', 1, 1, '2026-10-07 16:39:46', 1, '2026-10-07 16:39:46'),
(13, 52, 'Packing and Labeling', 1, 1, '2026-10-07 16:39:46', 1, '2026-10-07 16:39:46'),
(14, 61, 'Color Matching', 1, 1, '2026-10-07 16:39:46', 1, '2026-10-07 16:39:46'),
(15, 62, 'Color Fastness', 1, 1, '2026-10-07 16:39:46', 1, '2026-10-07 16:39:46'),
(16, 63, 'Color Bleeding', 1, 1, '2026-10-07 16:39:46', 1, '2026-10-07 16:39:46'),
(17, 71, 'Measurement', 1, 1, '2026-10-07 16:39:46', 1, '2026-10-07 16:39:46'),
(18, 72, 'Fit', 1, 1, '2026-10-07 16:39:46', 1, '2026-10-07 16:39:46'),
(19, 73, 'Comfort', 1, 1, '2026-10-07 16:39:46', 1, '2026-10-07 16:39:46');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `ctqs`
--

CREATE TABLE `ctqs` (
  `id_ctq` int(11) NOT NULL,
  `num_ctq` int(11) NOT NULL,
  `name_ctq` varchar(60) NOT NULL,
  `status_ctq` int(11) NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_by` int(11) NOT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `ctqs`
--

INSERT INTO `ctqs` (`id_ctq`, `num_ctq`, `name_ctq`, `status_ctq`, `created_by`, `created_at`, `updated_by`, `updated_at`) VALUES
(1, 10, 'External Compliance', 1, 1, '2026-10-07 16:29:43', 1, '2026-10-07 16:29:43'),
(2, 20, 'Safety', 1, 1, '2026-10-07 16:29:43', 1, '2026-10-07 16:29:43'),
(3, 30, 'Function', 1, 1, '2026-10-07 16:29:43', 1, '2026-10-07 16:29:43'),
(4, 40, 'Durability', 1, 1, '2026-10-07 16:29:43', 1, '2026-10-07 16:29:43'),
(5, 50, 'Appearance', 1, 1, '2026-10-07 16:29:43', 1, '2026-10-07 16:29:43'),
(6, 60, 'Color ', 1, 1, '2026-10-07 16:29:43', 1, '2026-10-07 16:29:43'),
(7, 70, 'Fit & Comfort', 1, 1, '2026-10-07 16:29:43', 1, '2026-10-07 16:29:43');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `defects`
--

CREATE TABLE `defects` (
  `id_def` int(11) NOT NULL,
  `id_ctq` int(11) NOT NULL,
  `id_code_ctq` int(11) NOT NULL,
  `num` varchar(10) NOT NULL,
  `def_class` varchar(80) NOT NULL,
  `status_def` int(11) NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_by` int(11) NOT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `defects`
--

INSERT INTO `defects` (`id_def`, `id_ctq`, `id_code_ctq`, `num`, `def_class`, `status_def`, `created_by`, `created_at`, `updated_by`, `updated_at`) VALUES
(1, 1, 1, '11.1', 'Personal protective equipment', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(2, 1, 1, '11.2', 'Battery containing/Electronics', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(3, 1, 1, '11.3', 'Food contact', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(4, 1, 1, '11.4', 'Toys', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(5, 1, 1, '11.5', 'Others - Product specific', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(6, 1, 2, '12.1', 'China (CMA)', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(7, 1, 2, '12.2', 'USA', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(8, 1, 2, '12.3', 'EU', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(9, 1, 2, '12.4', 'India', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(10, 1, 2, '12.5', 'South Korea', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(11, 1, 2, '12.6', 'Others - Market specific', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(12, 1, 3, '13.1', 'NOSCAE', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(13, 1, 3, '13.2', 'FIA', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(14, 1, 3, '13.3', 'FIFA', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(15, 1, 3, '13.4', 'Others - Sports associations', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(16, 1, 4, '14.1', 'Retail customer', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(17, 1, 4, '14.2', 'Desing collab', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(18, 1, 4, '14.3', 'Technology partner', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(19, 2, 5, '21.1', 'Construction / Material hazard', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(20, 2, 5, '21.2', 'Metal contamination', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(21, 2, 6, '22.1', 'A-01 / AFIRM', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(22, 2, 6, '22.2', 'PFAS', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(23, 2, 6, '22.3', 'Antimicrobial', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(24, 2, 7, '23.1', 'Mold(Fungus)', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(25, 2, 7, '23.2', 'Others - Biological', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(26, 3, 8, '31.1', 'Unvalidated functional/Tech concept claim', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(27, 3, 8, '31.2', 'Climacool', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(28, 3, 8, '31.3', 'Climawarm', 1, 1, '2026-10-08 12:02:48', 1, '2026-10-08 12:02:48'),
(29, 3, 8, '31.4', 'Climaproof', 1, 1, '2026-11-18 14:33:01', 1, '2026-11-18 14:33:01'),
(30, 3, 8, '31.5', 'Waterproof/Water resistant', 1, 1, '2026-11-18 14:37:05', 1, '2026-11-18 14:37:05'),
(31, 3, 8, '31.6', 'Cushioning', 1, 1, '2026-11-18 14:37:05', 1, '2026-11-18 14:37:05'),
(32, 3, 8, '31.7', 'Traction', 1, 1, '2026-11-18 14:46:14', 1, '2026-11-18 14:46:14'),
(33, 3, 8, '31.8', 'Energy return', 1, 1, '2026-11-18 14:46:14', 1, '2026-11-18 14:46:14'),
(34, 3, 8, '31.9', 'Stability', 1, 1, '2026-11-18 14:46:14', 1, '2026-11-18 14:46:14'),
(35, 3, 8, '31.10', 'Light weight', 1, 1, '2026-11-18 15:02:23', 1, '2026-11-18 15:02:23'),
(36, 3, 8, '31.11', 'Others - Validated Functional/Tech concept claim ', 1, 1, '2026-11-18 15:02:23', 1, '2026-11-18 15:02:23'),
(37, 3, 9, '32.1', 'Inappropriate for intended use ', 1, 1, '2026-11-18 15:02:23', 1, '2026-11-18 15:02:23'),
(38, 4, 10, '41.1', 'Main material durability', 1, 1, '2026-11-18 15:02:23', 1, '2026-11-18 15:02:23'),
(39, 4, 10, '41.2', 'Pilling', 1, 1, '2026-11-18 15:02:23', 1, '2026-11-18 15:02:23'),
(40, 4, 10, '41.3', 'Snagging', 1, 1, '2026-11-18 15:02:23', 1, '2026-11-18 15:02:23'),
(41, 4, 10, '41.4', 'Elasticity', 1, 1, '2026-11-18 15:02:23', 1, '2026-11-18 15:02:23'),
(42, 4, 10, '41.5', 'Branding / Logo durability', 1, 1, '2026-11-18 15:02:23', 1, '2026-11-18 15:02:23'),
(43, 4, 10, '41.6', 'Application durability', 1, 1, '2026-11-18 15:02:23', 1, '2026-11-18 15:02:23'),
(44, 4, 10, '41.7', 'Closure system durability ', 1, 1, '2026-11-18 15:02:23', 1, '2026-11-18 15:02:23'),
(45, 4, 10, '41.8', 'Bottom part durability ', 1, 1, '2026-11-18 15:02:23', 1, '2026-11-18 15:02:23'),
(46, 4, 10, '41.9', 'Bottom part abrasion ', 1, 1, '2026-11-18 15:02:23', 1, '2026-11-18 15:02:23'),
(47, 4, 10, '41.10', 'Bottom part bonding ', 1, 1, '2026-11-18 15:02:23', 1, '2026-11-18 15:02:23'),
(48, 4, 10, '41.11', 'Assembly bonding ', 1, 1, '2026-11-18 15:02:23', 1, '2026-11-18 15:02:23'),
(49, 4, 10, '41.12', 'Stitch/Seam Loose/Broken', 1, 1, '2026-11-18 15:02:23', 1, '2026-11-18 15:02:23'),
(50, 4, 10, '41.13', 'Wash fastness faults', 1, 1, '2026-11-18 15:02:23', 1, '2026-11-18 15:02:23'),
(51, 4, 10, '41.14', 'Leakage', 1, 1, '2026-11-18 15:02:23', 1, '2026-11-18 15:02:23'),
(52, 4, 10, '41.15', 'Others - Use & lifecycle', 1, 1, '2026-11-18 15:02:23', 1, '2026-11-18 15:02:23'),
(53, 4, 11, '42.1', 'Material Degradation / Aging', 1, 1, '2026-11-18 15:02:23', 1, '2026-11-18 15:02:23'),
(54, 5, 12, '51.1', 'Branding/Logo appearance ', 1, 1, '2026-11-18 15:10:43', 1, '2026-11-18 15:10:43'),
(55, 5, 12, '51.2', 'Symmetry/Alignment', 1, 1, '2026-11-18 15:10:43', 1, '2026-11-18 15:10:43'),
(56, 5, 12, '51.3', 'Shape', 1, 1, '2026-11-18 15:10:43', 1, '2026-11-18 15:10:43'),
(57, 5, 12, '51.4', 'Soiling', 1, 1, '2026-11-18 15:10:43', 1, '2026-11-18 15:10:43'),
(58, 5, 12, '51.5', 'Over Cementing/Priming/Buffing', 1, 1, '2026-11-18 15:10:43', 1, '2026-11-18 15:10:43'),
(59, 5, 12, '51.6', 'Stitch/Seam appearance', 1, 1, '2026-11-18 15:10:43', 1, '2026-11-18 15:10:43'),
(60, 5, 12, '51.7', 'Thread Ends', 1, 1, '2026-11-18 15:10:43', 1, '2026-11-18 15:10:43'),
(61, 5, 12, '51.8', 'Finishing', 1, 1, '2026-11-18 15:10:43', 1, '2026-11-18 15:10:43'),
(62, 5, 12, '51.9', 'Rework appearance', 1, 1, '2026-11-18 15:10:43', 1, '2026-11-18 15:10:43'),
(63, 5, 12, '51.10', 'Material appearance ', 1, 1, '2026-11-18 15:10:43', 1, '2026-11-18 15:10:43'),
(64, 5, 12, '51.11', 'Application appearance', 1, 1, '2026-11-18 15:26:08', 1, '2026-11-18 15:26:08'),
(65, 5, 12, '51.12', 'Wrong part / component', 1, 1, '2026-11-18 15:26:08', 1, '2026-11-18 15:26:08'),
(66, 5, 12, '51.13', 'Missing part / component ', 1, 1, '2026-11-18 15:26:08', 1, '2026-11-18 15:26:08'),
(67, 5, 12, '51.14', 'Others - Visual standard & measurables', 1, 1, '2026-11-18 15:26:08', 1, '2026-11-18 15:26:08'),
(68, 5, 13, '52.1', 'Outer carton ', 1, 1, '2026-11-18 15:26:08', 1, '2026-11-18 15:26:08'),
(69, 5, 13, '52.2', 'Inner box / Polybag', 1, 1, '2026-11-18 15:26:08', 1, '2026-11-18 15:26:08'),
(70, 5, 13, '52.3', 'Size / Size label ', 1, 1, '2026-11-18 15:26:08', 1, '2026-11-18 15:26:08'),
(71, 5, 13, '52.4', 'Individual / Product specific package item', 1, 1, '2026-11-18 15:26:08', 1, '2026-11-18 15:26:08'),
(72, 6, 14, '61.1', 'Color achievability', 1, 1, '2026-11-18 15:33:10', 1, '2026-11-18 15:33:10'),
(73, 6, 14, '61.2', 'Color consistency', 1, 1, '2026-11-18 15:33:10', 1, '2026-11-18 15:33:10'),
(74, 6, 15, '62.1', 'Discoloration', 1, 1, '2026-11-18 15:33:10', 1, '2026-11-18 15:33:10'),
(75, 6, 16, '63.1', 'Color Migration / Bleeding', 1, 1, '2026-11-18 15:33:10', 1, '2026-11-18 15:33:10'),
(76, 6, 16, '63.2', 'Marking on surface', 1, 1, '2026-11-18 15:33:10', 1, '2026-11-18 15:33:10'),
(77, 7, 17, '71.1', 'Product dimension / Measurement', 1, 1, '2026-11-18 15:33:10', 1, '2026-11-18 15:33:10'),
(78, 7, 18, '72.1', 'Size - too long ', 1, 1, '2026-11-18 15:33:10', 1, '2026-11-18 15:33:10'),
(79, 7, 18, '72.2', 'Size - too short', 1, 1, '2026-11-18 15:33:10', 1, '2026-11-18 15:33:10'),
(80, 7, 18, '72.3', 'Width - too wide', 1, 1, '2026-11-18 15:33:10', 1, '2026-11-18 15:33:10'),
(81, 7, 18, '72.4', 'Width - too narrow', 1, 1, '2026-11-18 15:33:10', 1, '2026-11-18 15:33:10'),
(82, 7, 18, '72.5', 'Ease of putting on / Taking off', 1, 1, '2026-11-18 15:41:17', 1, '2026-11-18 15:41:17'),
(83, 7, 18, '72.6', 'Heel slip / Loose ', 1, 1, '2026-11-18 15:41:17', 1, '2026-11-18 15:41:17'),
(84, 7, 18, '72.7', 'Closure system fit ', 1, 1, '2026-11-18 15:41:17', 1, '2026-11-18 15:41:17'),
(85, 7, 18, '72.8', 'Motion freedom ', 1, 1, '2026-11-18 15:41:17', 1, '2026-11-18 15:41:17'),
(86, 7, 19, '73.1', 'Haptic / Feel uncomfortable', 1, 1, '2026-11-18 15:41:17', 1, '2026-11-18 15:41:17'),
(87, 7, 19, '73.2', 'Irritation / Pressure point ', 1, 1, '2026-11-18 15:41:17', 1, '2026-11-18 15:41:17'),
(88, 7, 19, '73.3', 'Weight - too heavy ', 1, 1, '2026-11-18 15:41:17', 1, '2026-11-18 15:41:17'),
(89, 7, 19, '73.4', 'Weight - too light', 1, 1, '2026-11-18 15:41:17', 1, '2026-11-18 15:41:17'),
(90, 7, 19, '73.5', 'Hardness - too hard', 1, 1, '2026-11-18 15:41:17', 1, '2026-11-18 15:41:17'),
(91, 7, 19, '73.6', 'Hardness - too soft', 1, 1, '2026-11-18 15:41:17', 1, '2026-11-18 15:41:17'),
(92, 7, 19, '73.7', 'Wet cling', 1, 1, '2026-11-18 15:42:59', 1, '2026-11-18 15:42:59'),
(93, 7, 19, '73.8', 'Sheerness', 1, 1, '2026-11-18 15:42:59', 1, '2026-11-18 15:42:59'),
(94, 7, 19, '73.9', 'Noise / Squeak', 1, 1, '2026-11-18 15:42:59', 1, '2026-11-18 15:42:59');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `divisions`
--

CREATE TABLE `divisions` (
  `id_divi` int(11) NOT NULL,
  `division` varchar(50) NOT NULL,
  `status_divi` int(11) NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_by` int(11) NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `divisions`
--

INSERT INTO `divisions` (`id_divi`, `division`, `status_divi`, `created_by`, `created_at`, `updated_by`, `updated_at`) VALUES
(1, 'APP', 1, 1, '2026-10-05 16:12:52', 1, '2026-10-06 00:12:40');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `img_gnrls`
--

CREATE TABLE `img_gnrls` (
  `id_img_gnrl` int(11) NOT NULL,
  `id_ins_aql` int(11) NOT NULL,
  `des_gnrl` varchar(255) NOT NULL,
  `img_gnrl` varchar(255) NOT NULL,
  `status_img` int(11) NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_by` int(11) NOT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `inspection_types`
--

CREATE TABLE `inspection_types` (
  `id_ins_type` int(11) NOT NULL,
  `id_division` int(11) NOT NULL,
  `name_ins` varchar(60) NOT NULL,
  `level` varchar(60) NOT NULL,
  `status_type` int(11) NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_by` int(11) NOT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `inspection_types`
--

INSERT INTO `inspection_types` (`id_ins_type`, `id_division`, `name_ins`, `level`, `status_type`, `created_by`, `created_at`, `updated_by`, `updated_at`) VALUES
(1, 1, 'AQL OUTBOUND INSPECTION - REGULAR ORDERS', 'GENERAL INSPECTION LEVEL I ', 1, 1, '2026-10-06 10:53:57', 1, '2026-10-06 10:53:57'),
(2, 1, 'AQL OUTBOUND INSPECTION - JAPAN ORDERS', 'GENERAL INSPECTION LEVEL II ', 1, 1, '2026-10-06 10:53:57', 1, '2026-10-06 10:53:57'),
(3, 1, 'AQL OUTBOUND INSPECTION - 100%', 'GENERAL INSPECTION LEVEL 100%', 1, 1, '2026-10-06 10:53:57', 1, '2026-10-06 10:53:57'),
(4, 1, 'AQL OUTBOUND VALIDATION ', 'GENERAL INSPECTION LEVEL I ', 1, 1, '2026-10-06 10:53:57', 1, '2026-10-06 10:53:57');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `ins_aqls`
--

CREATE TABLE `ins_aqls` (
  `id_ins_aql` int(11) NOT NULL,
  `id_po` int(11) NOT NULL,
  `id_ins_type` int(11) NOT NULL,
  `id_aql` int(11) DEFAULT NULL,
  `result` enum('Aceptado','Rechazado') DEFAULT NULL,
  `defects` int(11) DEFAULT NULL,
  `ins_boxes` varchar(255) DEFAULT NULL,
  `started_at` datetime DEFAULT NULL,
  `finished_at` datetime DEFAULT NULL,
  `status_aql` int(11) NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_by` int(11) NOT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `myr_users`
--

CREATE TABLE `myr_users` (
  `id_user` int(11) NOT NULL,
  `id_rol` int(11) NOT NULL,
  `user` varchar(50) NOT NULL,
  `passwd_user` varchar(255) NOT NULL,
  `name_user` varchar(100) NOT NULL,
  `status_user` int(11) NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_by` int(11) NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `myr_users`
--

INSERT INTO `myr_users` (`id_user`, `id_rol`, `user`, `passwd_user`, `name_user`, `status_user`, `created_by`, `created_at`, `updated_by`, `updated_at`) VALUES
(1, 1, 'admin', '1234', 'Kenia Ramirez', 1, 1, '2026-09-15 16:01:38', 1, '2026-10-30 12:00:45'),
(2, 1, 'admin2', '12345', 'Carlos Ramirez', 1, 1, '2026-10-14 22:23:04', 1, '2026-11-17 14:29:38'),
(3, 2, 'rafael_rosas', '4321', 'Rafael Rosas', 1, 1, '2026-10-14 22:23:04', 1, '2026-10-14 22:23:04'),
(4, 3, 'guadalupe_mtz', '7894', 'Guadalupe Martinez', 1, 1, '2026-10-14 22:25:19', 1, '2026-10-14 22:25:19'),
(5, 3, 'carmen_lpz', '3579', 'Carmen Lopez', 1, 1, '2026-10-14 22:25:19', 1, '2026-10-14 22:25:19'),
(6, 3, 'hugo_garcia', '7412', 'Hugo García', 1, 1, '2026-10-14 22:25:19', 1, '2026-10-14 22:25:19'),
(26, 3, 'prueba1234', '123456789', 'Prueba', 0, 1, '2026-11-13 09:51:46', 1, '2026-11-17 12:39:02');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `pos`
--

CREATE TABLE `pos` (
  `id_po` int(11) NOT NULL,
  `id_user` int(11) DEFAULT NULL,
  `id_ins_type` int(11) DEFAULT NULL,
  `qty_type` enum('Total','Parcial') DEFAULT NULL,
  `qty_parts` int(11) DEFAULT NULL,
  `number_po` int(60) NOT NULL,
  `model_po` varchar(60) NOT NULL,
  `art_po` varchar(40) NOT NULL,
  `color_po` varchar(60) NOT NULL,
  `unit_rqstd` int(30) NOT NULL,
  `unit_delvd` int(30) NOT NULL,
  `status_po` int(11) NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_by` int(11) NOT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `rol_users`
--

CREATE TABLE `rol_users` (
  `id_rol` int(11) NOT NULL,
  `rol` varchar(60) NOT NULL,
  `status_rol` int(11) NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_by` int(11) NOT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `rol_users`
--

INSERT INTO `rol_users` (`id_rol`, `rol`, `status_rol`, `created_by`, `created_at`, `updated_by`, `updated_at`) VALUES
(1, 'Administrador', 1, 1, '2026-10-14 14:15:49', 1, '2026-10-14 14:15:49'),
(2, 'Gestión', 1, 1, '2026-10-14 14:21:35', 1, '2026-10-14 14:21:35'),
(3, 'Auditor', 1, 1, '2026-10-14 14:21:35', 1, '2026-10-14 14:21:35');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `sizes`
--

CREATE TABLE `sizes` (
  `id_size` int(11) NOT NULL,
  `name_size` varchar(20) NOT NULL,
  `status_size` int(11) NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_by` int(11) NOT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `sizes`
--

INSERT INTO `sizes` (`id_size`, `name_size`, `status_size`, `created_by`, `created_at`, `updated_by`, `updated_at`) VALUES
(1, 'XS', 1, 1, '2026-10-02 14:17:57', 1, '2026-10-02 14:17:57'),
(2, 'S', 1, 1, '2026-10-02 14:20:08', 1, '2026-10-02 14:20:08'),
(3, 'M', 1, 1, '2026-10-02 14:20:08', 1, '2026-10-02 14:20:08'),
(4, 'L', 1, 1, '2026-10-02 14:20:08', 1, '2026-10-02 14:20:08'),
(5, 'XL', 1, 1, '2026-10-02 14:20:08', 1, '2026-10-02 14:20:08'),
(6, 'XXL', 1, 1, '2026-10-02 14:20:08', 1, '2026-10-02 14:20:08'),
(7, 'XXXL', 1, 1, '2026-10-02 14:20:08', 1, '2026-10-02 14:20:08'),
(8, 'XXXXL', 1, 1, '2026-10-02 14:20:08', 1, '2026-10-02 14:20:08');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `sizes_pos`
--

CREATE TABLE `sizes_pos` (
  `id_size_po` int(11) NOT NULL,
  `id_po` int(11) NOT NULL,
  `id_size` int(11) NOT NULL,
  `pieces` int(20) NOT NULL,
  `min_box` int(50) DEFAULT NULL,
  `max_box` int(50) DEFAULT NULL,
  `status_sp` int(11) NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_by` int(11) NOT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `validations`
--

CREATE TABLE `validations` (
  `id_validation` int(11) NOT NULL,
  `id_val_des` int(11) NOT NULL,
  `id_val_op` int(11) NOT NULL,
  `id_ins_aql` int(11) NOT NULL,
  `status_val` int(11) NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_by` int(11) NOT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `val_categories`
--

CREATE TABLE `val_categories` (
  `id_val_cat` int(11) NOT NULL,
  `category` varchar(255) NOT NULL,
  `status_val_cat` int(11) NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_by` int(11) NOT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `val_categories`
--

INSERT INTO `val_categories` (`id_val_cat`, `category`, `status_val_cat`, `created_by`, `created_at`, `updated_by`, `updated_at`) VALUES
(1, 'General', 1, 1, '2026-11-27 14:56:34', 1, '2026-11-27 14:56:34'),
(2, 'Fabric & artwork checklist', 1, 1, '2026-11-27 14:56:34', 1, '2026-11-27 14:56:34'),
(3, 'Label', 1, 1, '2026-11-27 14:56:34', 1, '2026-11-27 14:56:34'),
(4, 'Packing', 1, 1, '2026-11-27 14:56:34', 1, '2026-11-27 14:56:34'),
(5, 'Measurements', 1, 1, '2026-11-27 14:56:34', 1, '2026-11-27 14:56:34');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `val_des`
--

CREATE TABLE `val_des` (
  `id_val_des` int(11) NOT NULL,
  `id_val_cat` int(11) NOT NULL,
  `description` varchar(255) NOT NULL,
  `status_des` int(11) NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_by` int(11) NOT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `val_des`
--

INSERT INTO `val_des` (`id_val_des`, `id_val_cat`, `description`, `status_des`, `created_by`, `created_at`, `updated_by`, `updated_at`) VALUES
(1, 1, 'Fabric approval', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01'),
(2, 1, 'Sealing Sample', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01'),
(3, 1, 'Metal Detection', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01'),
(4, 1, 'Finished Goods Testing ', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01'),
(5, 1, 'Moisture control (carton)', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01'),
(6, 1, 'Moisture control (garment)', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01'),
(7, 2, 'Color shade ', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01'),
(8, 2, 'Handfeel', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01'),
(9, 2, 'Appearance', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01'),
(10, 2, 'Print, embroidery and decorations', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01'),
(11, 3, 'Fiber content', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01'),
(12, 3, 'Care instructions', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01'),
(13, 3, 'Decorative label ', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01'),
(14, 3, 'Adicom label', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01'),
(15, 3, 'Country of origin', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01'),
(16, 3, 'Size key', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01'),
(17, 3, '8-flag label', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01'),
(18, 3, 'Additional label', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01'),
(19, 4, 'Shipping mark', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01'),
(20, 4, 'Plastic bag', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01'),
(21, 4, 'Color, size and quantity', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01'),
(22, 4, 'Hangtag', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01'),
(23, 5, 'Measure at least 2 pieces per size, according to the adidas inspection procedure', 1, 1, '2026-11-27 15:43:01', 1, '2026-11-27 15:43:01');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `val_options`
--

CREATE TABLE `val_options` (
  `id_val_op` int(11) NOT NULL,
  `option_val` varchar(255) NOT NULL,
  `status_val_op` int(11) NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_by` int(11) NOT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `val_options`
--

INSERT INTO `val_options` (`id_val_op`, `option_val`, `status_val_op`, `created_by`, `created_at`, `updated_by`, `updated_at`) VALUES
(1, 'Compliant', 1, 1, '2026-11-27 14:57:42', 1, '2026-11-27 14:57:42'),
(2, 'Non-compliant', 1, 1, '2026-11-27 14:57:42', 1, '2026-11-27 14:57:42'),
(3, 'N/A', 1, 1, '2026-11-27 14:57:42', 1, '2026-11-27 14:57:42');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `aql`
--
ALTER TABLE `aql`
  ADD PRIMARY KEY (`id_aql`),
  ADD KEY `id_country` (`id_country`);

--
-- Indices de la tabla `aql_country`
--
ALTER TABLE `aql_country`
  ADD PRIMARY KEY (`id_country`);

--
-- Indices de la tabla `aql_def`
--
ALTER TABLE `aql_def`
  ADD PRIMARY KEY (`id_aql_def`),
  ADD KEY `id_def` (`id_def`),
  ADD KEY `id_ins_aql` (`id_ins_aql`);

--
-- Indices de la tabla `code_ctqs`
--
ALTER TABLE `code_ctqs`
  ADD PRIMARY KEY (`id_code_ctq`);

--
-- Indices de la tabla `ctqs`
--
ALTER TABLE `ctqs`
  ADD PRIMARY KEY (`id_ctq`);

--
-- Indices de la tabla `defects`
--
ALTER TABLE `defects`
  ADD PRIMARY KEY (`id_def`),
  ADD KEY `id_ctq` (`id_ctq`),
  ADD KEY `id_code_ctq` (`id_code_ctq`);

--
-- Indices de la tabla `divisions`
--
ALTER TABLE `divisions`
  ADD PRIMARY KEY (`id_divi`);

--
-- Indices de la tabla `img_gnrls`
--
ALTER TABLE `img_gnrls`
  ADD PRIMARY KEY (`id_img_gnrl`),
  ADD KEY `id_ins_aql` (`id_ins_aql`);

--
-- Indices de la tabla `inspection_types`
--
ALTER TABLE `inspection_types`
  ADD PRIMARY KEY (`id_ins_type`),
  ADD KEY `id_division` (`id_division`);

--
-- Indices de la tabla `ins_aqls`
--
ALTER TABLE `ins_aqls`
  ADD PRIMARY KEY (`id_ins_aql`),
  ADD KEY `id_po` (`id_po`),
  ADD KEY `id_ins_type` (`id_ins_type`),
  ADD KEY `id_aql` (`id_aql`);

--
-- Indices de la tabla `myr_users`
--
ALTER TABLE `myr_users`
  ADD PRIMARY KEY (`id_user`),
  ADD KEY `id_rol` (`id_rol`);

--
-- Indices de la tabla `pos`
--
ALTER TABLE `pos`
  ADD PRIMARY KEY (`id_po`),
  ADD KEY `id_user` (`id_user`),
  ADD KEY `id_ins_type` (`id_ins_type`);

--
-- Indices de la tabla `rol_users`
--
ALTER TABLE `rol_users`
  ADD PRIMARY KEY (`id_rol`);

--
-- Indices de la tabla `sizes`
--
ALTER TABLE `sizes`
  ADD PRIMARY KEY (`id_size`);

--
-- Indices de la tabla `sizes_pos`
--
ALTER TABLE `sizes_pos`
  ADD PRIMARY KEY (`id_size_po`),
  ADD UNIQUE KEY `uq_sizes_pos_po_size` (`id_po`,`id_size`),
  ADD KEY `id_size` (`id_size`);

--
-- Indices de la tabla `validations`
--
ALTER TABLE `validations`
  ADD PRIMARY KEY (`id_validation`),
  ADD KEY `id_val_op` (`id_val_op`),
  ADD KEY `id_ins_aql` (`id_ins_aql`),
  ADD KEY `id_val_des` (`id_val_des`);

--
-- Indices de la tabla `val_categories`
--
ALTER TABLE `val_categories`
  ADD PRIMARY KEY (`id_val_cat`);

--
-- Indices de la tabla `val_des`
--
ALTER TABLE `val_des`
  ADD PRIMARY KEY (`id_val_des`),
  ADD KEY `id_val_cat` (`id_val_cat`);

--
-- Indices de la tabla `val_options`
--
ALTER TABLE `val_options`
  ADD PRIMARY KEY (`id_val_op`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `aql`
--
ALTER TABLE `aql`
  MODIFY `id_aql` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=30;

--
-- AUTO_INCREMENT de la tabla `aql_country`
--
ALTER TABLE `aql_country`
  MODIFY `id_country` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `aql_def`
--
ALTER TABLE `aql_def`
  MODIFY `id_aql_def` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `code_ctqs`
--
ALTER TABLE `code_ctqs`
  MODIFY `id_code_ctq` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=39;

--
-- AUTO_INCREMENT de la tabla `ctqs`
--
ALTER TABLE `ctqs`
  MODIFY `id_ctq` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `defects`
--
ALTER TABLE `defects`
  MODIFY `id_def` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=95;

--
-- AUTO_INCREMENT de la tabla `divisions`
--
ALTER TABLE `divisions`
  MODIFY `id_divi` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `img_gnrls`
--
ALTER TABLE `img_gnrls`
  MODIFY `id_img_gnrl` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `inspection_types`
--
ALTER TABLE `inspection_types`
  MODIFY `id_ins_type` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `ins_aqls`
--
ALTER TABLE `ins_aqls`
  MODIFY `id_ins_aql` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `myr_users`
--
ALTER TABLE `myr_users`
  MODIFY `id_user` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=27;

--
-- AUTO_INCREMENT de la tabla `pos`
--
ALTER TABLE `pos`
  MODIFY `id_po` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `rol_users`
--
ALTER TABLE `rol_users`
  MODIFY `id_rol` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `sizes`
--
ALTER TABLE `sizes`
  MODIFY `id_size` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT de la tabla `sizes_pos`
--
ALTER TABLE `sizes_pos`
  MODIFY `id_size_po` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `validations`
--
ALTER TABLE `validations`
  MODIFY `id_validation` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `val_categories`
--
ALTER TABLE `val_categories`
  MODIFY `id_val_cat` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `val_des`
--
ALTER TABLE `val_des`
  MODIFY `id_val_des` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=24;

--
-- AUTO_INCREMENT de la tabla `val_options`
--
ALTER TABLE `val_options`
  MODIFY `id_val_op` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `aql`
--
ALTER TABLE `aql`
  ADD CONSTRAINT `aql_ibfk_1` FOREIGN KEY (`id_country`) REFERENCES `aql_country` (`id_country`);

--
-- Filtros para la tabla `aql_def`
--
ALTER TABLE `aql_def`
  ADD CONSTRAINT `aql_def_ibfk_1` FOREIGN KEY (`id_def`) REFERENCES `defects` (`id_def`),
  ADD CONSTRAINT `aql_def_ibfk_2` FOREIGN KEY (`id_ins_aql`) REFERENCES `ins_aqls` (`id_ins_aql`);

--
-- Filtros para la tabla `defects`
--
ALTER TABLE `defects`
  ADD CONSTRAINT `defects_ibfk_1` FOREIGN KEY (`id_ctq`) REFERENCES `ctqs` (`id_ctq`),
  ADD CONSTRAINT `defects_ibfk_2` FOREIGN KEY (`id_code_ctq`) REFERENCES `code_ctqs` (`id_code_ctq`);

--
-- Filtros para la tabla `img_gnrls`
--
ALTER TABLE `img_gnrls`
  ADD CONSTRAINT `img_gnrls_ibfk_1` FOREIGN KEY (`id_ins_aql`) REFERENCES `ins_aqls` (`id_ins_aql`);

--
-- Filtros para la tabla `inspection_types`
--
ALTER TABLE `inspection_types`
  ADD CONSTRAINT `inspection_types_ibfk_1` FOREIGN KEY (`id_division`) REFERENCES `divisions` (`id_divi`);

--
-- Filtros para la tabla `ins_aqls`
--
ALTER TABLE `ins_aqls`
  ADD CONSTRAINT `ins_aqls_ibfk_1` FOREIGN KEY (`id_po`) REFERENCES `pos` (`id_po`),
  ADD CONSTRAINT `ins_aqls_ibfk_2` FOREIGN KEY (`id_ins_type`) REFERENCES `inspection_types` (`id_ins_type`),
  ADD CONSTRAINT `ins_aqls_ibfk_3` FOREIGN KEY (`id_aql`) REFERENCES `aql` (`id_aql`);

--
-- Filtros para la tabla `myr_users`
--
ALTER TABLE `myr_users`
  ADD CONSTRAINT `myr_users_ibfk_1` FOREIGN KEY (`id_rol`) REFERENCES `rol_users` (`id_rol`);

--
-- Filtros para la tabla `pos`
--
ALTER TABLE `pos`
  ADD CONSTRAINT `id_ins_type` FOREIGN KEY (`id_ins_type`) REFERENCES `inspection_types` (`id_ins_type`),
  ADD CONSTRAINT `pos_ibfk_1` FOREIGN KEY (`id_user`) REFERENCES `myr_users` (`id_user`);

--
-- Filtros para la tabla `sizes_pos`
--
ALTER TABLE `sizes_pos`
  ADD CONSTRAINT `sizes_pos_ibfk_1` FOREIGN KEY (`id_po`) REFERENCES `pos` (`id_po`),
  ADD CONSTRAINT `sizes_pos_ibfk_2` FOREIGN KEY (`id_size`) REFERENCES `sizes` (`id_size`);

--
-- Filtros para la tabla `validations`
--
ALTER TABLE `validations`
  ADD CONSTRAINT `validations_ibfk_2` FOREIGN KEY (`id_val_op`) REFERENCES `val_options` (`id_val_op`),
  ADD CONSTRAINT `validations_ibfk_3` FOREIGN KEY (`id_ins_aql`) REFERENCES `ins_aqls` (`id_ins_aql`),
  ADD CONSTRAINT `validations_ibfk_4` FOREIGN KEY (`id_val_des`) REFERENCES `val_des` (`id_val_des`);

--
-- Filtros para la tabla `val_des`
--
ALTER TABLE `val_des`
  ADD CONSTRAINT `val_des_ibfk_1` FOREIGN KEY (`id_val_cat`) REFERENCES `val_categories` (`id_val_cat`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

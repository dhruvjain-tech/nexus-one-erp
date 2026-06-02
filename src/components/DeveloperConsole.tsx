/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Terminal, Database, Code, FileCode, Check, Copy } from "lucide-react";

export default function DeveloperConsole() {
  const [activeSubTab, setActiveSubTab] = useState<"postgres" | "spring-entities" | "spring-security" | "spring-controllers">("postgres");
  const [copied, setCopied] = useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const postgresDDL = `-- ====================================================
-- NEXUS ONE COMPREHENSIVE ENTERPRISE POSTGRESQL SCHEMA
-- PRODUCTION READY DDL WITH RELATIONSHIPS, CONSTRAINTS, INDEXES
-- Inspired by SAP HANA & Salesforce Architecture
-- ====================================================

-- CREATE TYPE SCHEMAENUMS FOR STANDARD LOOKUPS
CREATE TYPE user_role AS ENUM (
  'Super Admin', 'CEO', 'CFO', 'COO', 'CTO', 
  'Finance Manager', 'Sales Manager', 'HR Manager', 
  'Inventory Manager', 'Employee'
);

CREATE TYPE transaction_type AS ENUM ('INCOME', 'EXPENSE');
CREATE TYPE transaction_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
CREATE TYPE deal_stage AS ENUM ('LEAD', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST');
CREATE TYPE po_status AS ENUM ('PENDING', 'APPROVED', 'RECEIVED', 'CANCELLED');
CREATE TYPE employee_status AS ENUM ('Active', 'On Leave', 'Suspended', 'Terminated');

-- 1. COMPANIES REGISTRY (SAP HANA Core)
CREATE TABLE companies (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  ticker VARCHAR(20) UNIQUE,
  industry VARCHAR(150) NOT NULL,
  founded_year INT NOT NULL CHECK (founded_year > 1900),
  contact_email VARCHAR(255) NOT NULL,
  headquarters VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. BRANCHES INDEX REGISTRY
CREATE TABLE branches (
  id VARCHAR(50) PRIMARY KEY,
  company_id VARCHAR(50) NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  country VARCHAR(100) NOT NULL,
  manager_name VARCHAR(150) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. CORPORATE DEPARTMENTS budget schemas
CREATE TABLE departments (
  id VARCHAR(50) PRIMARY KEY,
  branch_id VARCHAR(50) NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  budget NUMERIC(15, 2) NOT NULL CHECK (budget >= 0),
  manager_name VARCHAR(150) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. PARALLEL BUSINESS SOLUTIONS UNITS
CREATE TABLE business_units (
  id VARCHAR(50) PRIMARY KEY,
  company_id VARCHAR(50) NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  division VARCHAR(150) NOT NULL,
  revenue_target NUMERIC(15, 2) NOT NULL DEFAULT 0.0 CHECK (revenue_target >= 0)
);

-- 5. CORPORATE USER CREDENTIAL STRUCTURES
CREATE TABLE users (
  id VARCHAR(50) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(150) NOT NULL,
  password VARCHAR(255) NOT NULL, -- Bcrypt encrypted
  role user_role NOT NULL DEFAULT 'Employee',
  company_id VARCHAR(50) NOT NULL REFERENCES companies(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. SERVICENOW HR WORKFORCE REGISTRY
CREATE TABLE employees (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  role user_role NOT NULL DEFAULT 'Employee',
  department VARCHAR(100) NOT NULL,
  branch VARCHAR(150) NOT NULL,
  salary NUMERIC(12, 2) NOT NULL CHECK (salary >= 0),
  status employee_status NOT NULL DEFAULT 'Active',
  join_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. SAP FICO TRANSACTIONS GENERAL LEDGER
CREATE TABLE transactions (
  id VARCHAR(50) PRIMARY KEY,
  type transaction_type NOT NULL,
  amount NUMERIC(15, 2) NOT NULL CHECK (amount > 0),
  category VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  date DATE NOT NULL,
  status transaction_status NOT NULL DEFAULT 'PENDING',
  branch_id VARCHAR(50) REFERENCES branches(id) ON DELETE SET NULL,
  department_id VARCHAR(50) REFERENCES departments(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. SALESFORCE CRM DEALS PIPELINE
CREATE TABLE deals (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  value NUMERIC(15, 2) NOT NULL CHECK (value >= 0),
  stage deal_stage NOT NULL DEFAULT 'LEAD',
  client_name VARCHAR(255) NOT NULL,
  owner_name VARCHAR(150) NOT NULL,
  probability INT NOT NULL DEFAULT 50 CHECK (probability BETWEEN 0 AND 100),
  date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9. VENDORS REGISTRY
CREATE TABLE vendors (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  contact VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL,
  rating NUMERIC(2, 1) DEFAULT 5.0 CHECK (rating BETWEEN 0.0 AND 5.0),
  active_orders_count INT NOT NULL DEFAULT 0,
  balance NUMERIC(15, 2) DEFAULT 0.0
);

-- 10. MATERIALS PURCHASE REQUISITIONS
CREATE TABLE purchase_orders (
  id VARCHAR(50) PRIMARY KEY,
  vendor_id VARCHAR(50) NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  vendor_name VARCHAR(255) NOT NULL,
  item VARCHAR(255) NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price > 0),
  total_value NUMERIC(15, 2) NOT NULL CHECK (total_value > 0),
  status po_status NOT NULL DEFAULT 'PENDING',
  date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 11. INVENTORY STOCK ITEMS
CREATE TABLE inventory_items (
  id VARCHAR(50) PRIMARY KEY,
  sku VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(150) NOT NULL,
  quantity INT NOT NULL CHECK (quantity >= 0),
  min_stock INT NOT NULL DEFAULT 5 CHECK (min_stock >= 0),
  price NUMERIC(12, 2) NOT NULL CHECK (price > 0),
  unit VARCHAR(25) NOT NULL DEFAULT 'Units',
  warehouse VARCHAR(150) NOT NULL
);

-- INDEXES OPTIMIZATIONS (SAP HANA mapping indexing queries)
CREATE INDEX idx_user_email ON users(email);
CREATE INDEX idx_employee_email ON employees(email);
CREATE INDEX idx_transaction_date ON transactions(date);
CREATE INDEX idx_transaction_side ON transactions(type);
CREATE INDEX idx_deal_stage ON deals(stage);
CREATE INDEX idx_po_vendor ON purchase_orders(vendor_id);
CREATE INDEX idx_inventory_sku ON inventory_items(sku);
`;

  const springEntities = `// ====================================================
// SPRING BOOT ENTERPRISE JPA ENTITIES & REPOSITORIES
// PRODUCTION READY JPA CODE IN FULL STRICT TYPING
// ====================================================

package com.nexusone.domain;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "transactions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TransactionEntity {

    @Id
    @Column(length = 50)
    private String id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TransactionType type;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false, length = 100)
    private String category;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private LocalDate date;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TransactionStatus status;

    @Column(name = "branch_id", length = 50)
    private String branchId;

    @Column(name = "department_id", length = 50)
    private String departmentId;
}

enum TransactionType {
    INCOME, EXPENSE
}

enum TransactionStatus {
    PENDING, APPROVED, REJECTED
}

// JPA REPOSITORY INTERFACE (DAO)
package com.nexusone.repository;

import com.nexusone.domain.TransactionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<TransactionEntity, String> {
    
    List<TransactionEntity> findByType(String type);
    
    @Query("SELECT SUM(t.amount) FROM TransactionEntity t WHERE t.type = 'INCOME'")
    BigDecimal calculateTotalRevenues();

    @Query("SELECT SUM(t.amount) FROM TransactionEntity t WHERE t.type = 'EXPENSE'")
    BigDecimal calculateTotalExpenses();
}
`;

  const springSecurity = `// ====================================================
// SPRING SECURITY WEB SECURITY & REQUISITION JWT FILTERS
// FULL SPECIFICATION SECURITY ARCHITECTURE
// ====================================================

package com.nexusone.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfiguration {

    private final JwtAuthenticationFilter jwtAuthFilter;

    public SecurityConfiguration(JwtAuthenticationFilter jwtAuthFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/api/developer/**").permitAll()
                .requestMatchers("/api/admin/**").hasRole("Super Admin")
                .anyRequest().authenticated()
            )
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
`;

  const springControllers = `// ====================================================
// REST CONTROLLERS TO PROVIDE CLEAN CORE ENDPOINTS
// COMPLETE MAPPING SERVICES FOR FRONTEND REACT INTEGRATION
// ====================================================

package com.nexusone.controller;

import com.nexusone.domain.TransactionEntity;
import com.nexusone.repository.TransactionRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/finance")
@CrossOrigin(origins = "*")
public class FinanceController {

    private final TransactionRepository transactionRepository;

    public FinanceController(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    @GetMapping("/transactions")
    public ResponseEntity<List<TransactionEntity>> getAllTransactions() {
        return ResponseEntity.ok(transactionRepository.findAll());
    }

    @PostMapping("/transactions")
    @PreAuthorize("hasAnyRole('Super Admin', 'CFO', 'Finance Manager')")
    public ResponseEntity<TransactionEntity> commitTransaction(@RequestBody TransactionEntity transaction) {
        if (transaction.getId() == null) {
            transaction.setId("txn-" + System.currentTimeMillis());
        }
        TransactionEntity saved = transactionRepository.save(transaction);
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/transactions/{id}")
    @PreAuthorize("hasAnyRole('Super Admin', 'CFO')")
    public ResponseEntity<?> voidTransaction(@PathVariable String id) {
        return transactionRepository.findById(id)
            .map(t -> {
                transactionRepository.delete(t);
                return ResponseEntity.ok().build();
            })
            .orElse(ResponseEntity.notFound().build());
    }
}
`;

  const getActiveCode = () => {
    switch (activeSubTab) {
      case "postgres": return postgresDDL;
      case "spring-entities": return springEntities;
      case "spring-security": return springSecurity;
      case "spring-controllers": return springControllers;
      default: return postgresDDL;
    }
  };

  return (
    <div id="developer-portal-container" className="space-y-6 font-mono text-xs text-slate-300">
      
      {/* Title banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-900/40 border border-blue-500/20 rounded-lg">
            <Terminal className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h3 className="font-semibold text-white uppercase text-sm">SAP Developer Workbench Portal</h3>
            <p className="text-[10px] text-slate-500 font-sans tracking-wide mt-0.5">Absolute compliant PostgreSQL DDL and Spring Boot enterprise architectures</p>
          </div>
        </div>

        <button
          onClick={() => handleCopy(getActiveCode())}
          className="bg-blue-600 hover:bg-blue-500 text-white px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 hover:cursor-pointer transition-all"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? "Copied code" : "Copy absolute Source code"}</span>
        </button>
      </div>

      {/* Explorer splits */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Navigation Sidebar Explorer directories (Left 3 cols) */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-800/80">
          <div className="p-3.5 bg-slate-950/60 font-semibold text-slate-200 flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-400" />
            <span>Nexus Architecture files</span>
          </div>

          <div className="p-2 space-y-1">
            <button
              onClick={() => setActiveSubTab("postgres")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-left transition-all text-[11px] font-medium hover:cursor-pointer ${
                activeSubTab === "postgres" ? "bg-slate-800 text-blue-400 font-bold" : "text-slate-400 hover:bg-slate-800/30 hover:text-slate-200"
              }`}
            >
              <Database className="w-4 h-4 shrink-0 text-slate-500" />
              <span>postgres-schema.sql</span>
            </button>

            <button
              onClick={() => setActiveSubTab("spring-entities")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-left transition-all text-[11px] font-medium hover:cursor-pointer ${
                activeSubTab === "spring-entities" ? "bg-slate-800 text-blue-400 font-bold" : "text-slate-400 hover:bg-slate-800/30 hover:text-slate-200"
              }`}
            >
              <FileCode className="w-4 h-4 shrink-0 text-slate-500" />
              <span>FicoTransactionEntity.java</span>
            </button>

            <button
              onClick={() => setActiveSubTab("spring-security")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-left transition-all text-[11px] font-medium hover:cursor-pointer ${
                activeSubTab === "spring-security" ? "bg-slate-800 text-blue-400 font-bold" : "text-slate-400 hover:bg-slate-800/30 hover:text-slate-200"
              }`}
            >
              <FileCode className="w-4 h-4 shrink-0 text-slate-500" />
              <span>WebSecurityConfig.java</span>
            </button>

            <button
              onClick={() => setActiveSubTab("spring-controllers")}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-left transition-all text-[11px] font-medium hover:cursor-pointer ${
                activeSubTab === "spring-controllers" ? "bg-slate-800 text-blue-400 font-bold" : "text-slate-400 hover:bg-slate-800/30 hover:text-slate-200"
              }`}
            >
              <Code className="w-4 h-4 shrink-0 text-slate-500" />
              <span>FinanceController.java</span>
            </button>
          </div>
        </div>

        {/* Source view code terminal (Right 9 cols) */}
        <div className="lg:col-span-9 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col h-140">
          <div className="px-4 py-2.5 bg-slate-950 flex items-center justify-between border-b border-slate-800">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Ledger code compiler terminal</span>
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 bg-red-500 rounded-full"></span>
              <span className="w-2.5 h-2.5 bg-yellow-500 rounded-full"></span>
              <span className="w-2.5 h-2.5 bg-green-500 rounded-full"></span>
            </div>
          </div>

          <pre className="flex-1 overflow-auto p-5 text-slate-300 font-mono text-xs leading-relaxed bg-[radial-gradient(ellipse_at_top_right,#020617,#0f172a)] whitespace-pre overflow-x-auto select-text font-medium selection:bg-blue-600/30 selection:text-white">
            <code>
              {getActiveCode()}
            </code>
          </pre>
        </div>

      </div>

    </div>
  );
}

import React from 'react';
import { Badge } from '../UI/Badge';
import { Loader2, CheckCircle2, AlertTriangle, FileText, Cpu, Database } from 'lucide-react';

const DocumentStatus = ({ status, error = null }) => {
  switch (status) {
    case 'COMPLETED':
      return (
        <Badge variant="success" className="gap-1">
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
          Indexed & Active
        </Badge>
      );

    case 'FAILED':
      return (
        <Badge variant="danger" className="gap-1" title={error}>
          <AlertTriangle className="w-3 h-3 text-rose-400" />
          Failed
        </Badge>
      );

    case 'EMBEDDING':
      return (
        <Badge variant="primary" className="gap-1 animate-pulse">
          <Database className="w-3 h-3 text-primary-400 animate-spin" />
          Generating Vectors...
        </Badge>
      );

    case 'CHUNKING':
      return (
        <Badge variant="cyan" className="gap-1 animate-pulse">
          <Cpu className="w-3 h-3 text-cyan-400" />
          Chunking Text...
        </Badge>
      );

    case 'PARSING':
    case 'CLEANING':
      return (
        <Badge variant="warning" className="gap-1 animate-pulse">
          <Loader2 className="w-3 h-3 text-amber-400 animate-spin" />
          Parsing Content...
        </Badge>
      );

    case 'UPLOADED':
    default:
      return (
        <Badge variant="default" className="gap-1">
          <FileText className="w-3 h-3 text-slate-400" />
          Queued
        </Badge>
      );
  }
};

export default DocumentStatus;
